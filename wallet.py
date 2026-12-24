"""Solana wallet and balance utilities.

Private keys are read only from the environment and never logged.
"""

from __future__ import annotations

import base64
from decimal import Decimal

from solders.keypair import Keypair
from solders.message import to_bytes_versioned
from solders.pubkey import Pubkey
from solders.transaction import VersionedTransaction
from solana.rpc.async_api import AsyncClient
from solana.rpc.types import TxOpts

from config import BotConfig


class SolanaWallet:
    def __init__(self, config: BotConfig) -> None:
        self.config = config
        self.client = AsyncClient(config.rpc_url)
        self._keypair: Keypair | None = None

    @property
    def keypair(self) -> Keypair:
        if self._keypair is None:
            if not self.config.private_key:
                raise RuntimeError("SOLANA_PRIVATE_KEY is required when dry-run is disabled")
            try:
                raw = bytes(int(value) for value in self.config.private_key.strip("[] ").split(","))
                self._keypair = Keypair.from_bytes(raw)
            except (ValueError, TypeError) as exc:
                raise RuntimeError("SOLANA_PRIVATE_KEY must be a JSON-style byte array") from exc
        return self._keypair

    @property
    def public_key(self) -> Pubkey:
        return self.keypair.pubkey()

    async def sol_balance(self) -> Decimal:
        response = await self.client.get_balance(self.public_key)
        return Decimal(response.value) / Decimal(1_000_000_000)

    async def ensure_trade_funds(self, required_sol: Decimal, risk_limit: Decimal) -> None:
        balance = await self.sol_balance()
        if balance < required_sol:
            raise RuntimeError(f"Insufficient SOL balance: need {required_sol}, have {balance}")
        if required_sol > balance * risk_limit / Decimal(100):
            raise RuntimeError("Trade exceeds the configured wallet risk percentage")

    async def sign_and_send_swap(self, encoded_transaction: str) -> str:
        raw_transaction = VersionedTransaction.from_bytes(base64.b64decode(encoded_transaction))
        signature = self.keypair.sign_message(to_bytes_versioned(raw_transaction.message))
        signed_transaction = VersionedTransaction.populate(raw_transaction.message, [signature])
        response = await self.client.send_raw_transaction(bytes(signed_transaction), opts=TxOpts(skip_preflight=False))
        return str(response.value)

    async def close(self) -> None:
        await self.client.close()
