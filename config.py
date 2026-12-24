"""Validated configuration loaded from environment variables."""

from __future__ import annotations

import os
from dataclasses import dataclass
from decimal import Decimal

from dotenv import load_dotenv

load_dotenv()


def env_bool(name: str, default: bool) -> bool:
    value = os.getenv(name)
    return default if value is None else value.lower() in {"1", "true", "yes", "on"}


def env_decimal(name: str, default: str) -> Decimal:
    value = os.getenv(name, default)
    parsed = Decimal(value)
    if parsed <= 0:
        raise ValueError(f"{name} must be greater than zero")
    return parsed


@dataclass(frozen=True)
class BotConfig:
    rpc_url: str
    jupiter_url: str
    network: str
    private_key: str
    target_mint: str
    quote_mint: str
    base_trade_size: Decimal
    take_profit_pct: Decimal
    stop_loss_pct: Decimal
    max_consecutive_losses: int
    max_wallet_risk_pct: Decimal
    daily_loss_limit: Decimal
    total_loss_limit: Decimal
    slippage_bps: int
    cooldown_seconds: int
    poll_seconds: int
    dry_run: bool
    state_file: str
    log_file: str
    log_level: str
    telegram_bot_token: str
    telegram_chat_id: str

    @classmethod
    def from_env(cls) -> "BotConfig":
        network = os.getenv("SOLANA_NETWORK", "devnet").lower()
        if network not in {"devnet", "mainnet-beta"}:
            raise ValueError("SOLANA_NETWORK must be devnet or mainnet-beta")
        max_losses = int(os.getenv("MAX_CONSECUTIVE_LOSSES", "5"))
        if not 1 <= max_losses <= 12:
            raise ValueError("MAX_CONSECUTIVE_LOSSES must be between 1 and 12")
        slippage_bps = int(os.getenv("SLIPPAGE_BPS", "50"))
        if not 1 <= slippage_bps <= 500:
            raise ValueError("SLIPPAGE_BPS must be between 1 and 500")
        risk = env_decimal("MAX_WALLET_RISK_PCT", "5")
        if risk > 100:
            raise ValueError("MAX_WALLET_RISK_PCT cannot exceed 100")
        return cls(
            rpc_url=os.getenv("SOLANA_RPC_URL", "https://api.devnet.solana.com"),
            jupiter_url=os.getenv("JUPITER_API_URL", "https://quote-api.jup.ag/v6"),
            network=network,
            private_key=os.getenv("SOLANA_PRIVATE_KEY", ""),
            target_mint=os.getenv("TARGET_TOKEN_MINT", ""),
            quote_mint=os.getenv("QUOTE_MINT", "So11111111111111111111111111111111111111112"),
            base_trade_size=env_decimal("BASE_TRADE_SIZE", "0.1"),
            take_profit_pct=env_decimal("TAKE_PROFIT_PCT", "12"),
            stop_loss_pct=env_decimal("STOP_LOSS_PCT", "6"),
            max_consecutive_losses=max_losses,
            max_wallet_risk_pct=risk,
            daily_loss_limit=env_decimal("DAILY_LOSS_LIMIT", "1"),
            total_loss_limit=env_decimal("TOTAL_LOSS_LIMIT", "5"),
            slippage_bps=slippage_bps,
            cooldown_seconds=int(os.getenv("COOLDOWN_SECONDS", "60")),
            poll_seconds=int(os.getenv("POLL_SECONDS", "10")),
            dry_run=env_bool("DRY_RUN", True),
            state_file=os.getenv("STATE_FILE", "martbot_state.json"),
            log_file=os.getenv("LOG_FILE", "martbot.log"),
            log_level=os.getenv("LOG_LEVEL", "INFO"),
            telegram_bot_token=os.getenv("TELEGRAM_BOT_TOKEN", ""),
            telegram_chat_id=os.getenv("TELEGRAM_CHAT_ID", ""),
        )
