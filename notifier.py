"""Optional Telegram notifications."""

from __future__ import annotations

import aiohttp

from config import BotConfig


class TelegramNotifier:
    def __init__(self, config: BotConfig) -> None:
        self.token = config.telegram_bot_token
        self.chat_id = config.telegram_chat_id

    async def send(self, message: str) -> None:
        if not self.token or not self.chat_id:
            return
        url = f"https://api.telegram.org/bot{self.token}/sendMessage"
        async with aiohttp.ClientSession() as session:
            async with session.post(url, json={"chat_id": self.chat_id, "text": message}, timeout=aiohttp.ClientTimeout(total=10)) as response:
                if response.status >= 300:
                    raise RuntimeError(f"Telegram notification failed with HTTP {response.status}")

    async def trade_result(self, side: str, pnl: str, streak: int, balance: str) -> None:
        await self.send(f"MartBot {side} closed | P&L: {pnl} SOL | streak: {streak} | balance: {balance} SOL")
