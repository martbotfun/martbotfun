"""Jupiter v6 quote and swap helpers."""

from __future__ import annotations

from typing import Any

import aiohttp


class JupiterError(RuntimeError):
    pass


class JupiterClient:
    def __init__(self, api_url: str, session: aiohttp.ClientSession | None = None) -> None:
        self.api_url = api_url.rstrip("/")
        self._session = session

    async def quote(self, input_mint: str, output_mint: str, amount: int, slippage_bps: int) -> dict[str, Any]:
        params = {"inputMint": input_mint, "outputMint": output_mint, "amount": amount, "slippageBps": slippage_bps}
        session = self._session or aiohttp.ClientSession()
        owns_session = self._session is None
        try:
            async with session.get(f"{self.api_url}/quote", params=params, timeout=aiohttp.ClientTimeout(total=15)) as response:
                if response.status != 200:
                    raise JupiterError(f"Jupiter quote failed with HTTP {response.status}")
                payload = await response.json()
                if not payload.get("outAmount"):
                    raise JupiterError("Jupiter returned an empty quote")
                return payload
        finally:
            if owns_session:
                await session.close()

    async def swap(self, quote_response: dict[str, Any], user_public_key: str) -> str:
        if not user_public_key:
            raise JupiterError("A wallet public key is required for swaps")
        session = self._session or aiohttp.ClientSession()
        owns_session = self._session is None
        try:
            async with session.post(
                f"{self.api_url}/swap",
                json={"quoteResponse": quote_response, "userPublicKey": user_public_key, "wrapAndUnwrapSol": True, "dynamicComputeUnitLimit": True},
                timeout=aiohttp.ClientTimeout(total=30),
            ) as response:
                if response.status != 200:
                    raise JupiterError(f"Jupiter swap failed with HTTP {response.status}")
                payload = await response.json()
                transaction = payload.get("swapTransaction")
                if not transaction:
                    raise JupiterError("Jupiter returned no swap transaction")
                return transaction
        finally:
            if owns_session:
                await session.close()
