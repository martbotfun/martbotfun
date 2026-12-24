"""Guarded Martingale strategy engine.

The strategy doubles the next size only after a loss and resets after a win.
A persisted state file makes restarts resumable without keeping secrets on disk.
"""

from __future__ import annotations

import asyncio
import json
import logging
from dataclasses import asdict, dataclass
from datetime import date
from decimal import Decimal
from pathlib import Path

from config import BotConfig
from jupiter import JupiterClient
from notifier import TelegramNotifier
from wallet import SolanaWallet

logger = logging.getLogger("martbot.strategy")


@dataclass
class BotState:
    streak: int = 0
    next_size: str = "0.1"
    daily_loss: str = "0"
    total_loss: str = "0"
    state_date: str = ""
    stopped: bool = False


class MartingaleBot:
    def __init__(self, config: BotConfig, wallet: SolanaWallet, notifier: TelegramNotifier) -> None:
        self.config = config
        self.wallet = wallet
        self.notifier = notifier
        self.jupiter = JupiterClient(config.jupiter_url)
        self.state = self._load_state()
        self.stop_event = asyncio.Event()
        self.paper_cycle = 0
        self.logger = logger

    def _load_state(self) -> BotState:
        path = Path(self.config.state_file)
        if not path.exists():
            return BotState(next_size=str(self.config.base_trade_size), state_date=date.today().isoformat())
        try:
            state = BotState(**json.loads(path.read_text()))
        except (OSError, TypeError, ValueError):
            return BotState(next_size=str(self.config.base_trade_size), state_date=date.today().isoformat())
        if state.state_date != date.today().isoformat():
            state.daily_loss = "0"
            state.state_date = date.today().isoformat()
        return state

    def _save_state(self) -> None:
        Path(self.config.state_file).write_text(json.dumps(asdict(self.state), indent=2))

    async def stop(self) -> None:
        self.state.stopped = True
        self._save_state()
        self.stop_event.set()
        await self.wallet.close()

    def _guardrails_allow(self, size: Decimal) -> bool:
        return (
            not self.state.stopped
            and int(self.state.streak) < self.config.max_consecutive_losses
            and Decimal(self.state.daily_loss) < self.config.daily_loss_limit
            and Decimal(self.state.total_loss) < self.config.total_loss_limit
            and size <= self.config.base_trade_size * (Decimal(2) ** self.config.max_consecutive_losses)
        )

    async def run(self) -> None:
        if not self.config.dry_run:
            await self.wallet.ensure_trade_funds(self.config.base_trade_size, self.config.max_wallet_risk_pct)
        while not self.stop_event.is_set():
            size = Decimal(self.state.next_size)
            if not self._guardrails_allow(size):
                self.logger.warning("Safety limit reached; bot is paused")
                await self.notifier.send("MartBot paused: a configured safety limit was reached.")
                return
            try:
                result = await self.evaluate_cycle(size)
                self.record_result(result)
                balance = await self.wallet.sol_balance() if not self.config.dry_run else Decimal("0")
                await self.notifier.trade_result("cycle", f"{result:.4f}", self.state.streak, f"{balance:.4f}")
            except Exception as exc:
                self.logger.exception("Strategy cycle failed: %s", exc)
                await self.notifier.send(f"MartBot error: {type(exc).__name__}. Trading paused for this cycle.")
            try:
                await asyncio.wait_for(self.stop_event.wait(), timeout=self.config.cooldown_seconds)
            except asyncio.TimeoutError:
                continue

    async def evaluate_cycle(self, size: Decimal) -> Decimal:
        if self.config.dry_run:
            return await self._paper_cycle(size)
        if not self.config.target_mint:
            raise RuntimeError("TARGET_TOKEN_MINT is required for live trading")
        await self.wallet.ensure_trade_funds(size, self.config.max_wallet_risk_pct)
        size_lamports = int(size * Decimal(1_000_000_000))
        buy_quote = await self.jupiter.quote(self.config.quote_mint, self.config.target_mint, size_lamports, self.config.slippage_bps)
        token_amount = int(buy_quote["outAmount"])
        swap_transaction = await self.jupiter.swap(buy_quote, str(self.wallet.public_key))
        buy_signature = await self.wallet.sign_and_send_swap(swap_transaction)
        self.logger.info("Buy submitted | signature=%s", buy_signature)

        while not self.stop_event.is_set():
            await asyncio.sleep(self.config.poll_seconds)
            sell_quote = await self.jupiter.quote(self.config.target_mint, self.config.quote_mint, token_amount, self.config.slippage_bps)
            exit_value = Decimal(sell_quote["outAmount"]) / Decimal(1_000_000_000)
            pnl_pct = (exit_value / size - Decimal(1)) * Decimal(100)
            if pnl_pct >= self.config.take_profit_pct or pnl_pct <= -self.config.stop_loss_pct:
                sell_transaction = await self.jupiter.swap(sell_quote, str(self.wallet.public_key))
                sell_signature = await self.wallet.sign_and_send_swap(sell_transaction)
                self.logger.info("Exit submitted | signature=%s | pnl_pct=%s", sell_signature, pnl_pct)
                return exit_value - size
        raise RuntimeError("Stop requested while monitoring position")

    async def _paper_cycle(self, size: Decimal) -> Decimal:
        self.paper_cycle += 1
        await asyncio.sleep(self.config.poll_seconds)
        # Paper mode alternates realistic target outcomes so guardrails can be tested without a network.
        is_loss = self.paper_cycle % 3 == 0
        percentage = -self.config.stop_loss_pct if is_loss else self.config.take_profit_pct
        result = size * percentage / Decimal(100)
        self.logger.info("Paper trade closed | pnl=%s SOL | pnl_pct=%s", result, percentage)
        return result

    def record_result(self, pnl: Decimal) -> None:
        if pnl < 0:
            self.state.streak += 1
            self.state.next_size = str(Decimal(self.state.next_size) * 2)
            self.state.daily_loss = str(Decimal(self.state.daily_loss) + abs(pnl))
            self.state.total_loss = str(Decimal(self.state.total_loss) + abs(pnl))
        else:
            self.state.streak = 0
            self.state.next_size = str(self.config.base_trade_size)
        self._save_state()
        self.logger.info("Result | pnl=%s SOL | next_size=%s SOL | streak=%s", pnl, self.state.next_size, self.state.streak)
