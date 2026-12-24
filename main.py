"""MartBot entry point.

The default mode is paper trading. Real swaps require an explicit dry_run=false
configuration and a separately managed wallet key in the environment.
"""

from __future__ import annotations

import asyncio
import logging
import signal

from config import BotConfig
from martingale import MartingaleBot
from notifier import TelegramNotifier
from wallet import SolanaWallet


def configure_logging(config: BotConfig) -> None:
    handlers: list[logging.Handler] = [logging.StreamHandler()]
    if config.log_file:
        handlers.append(logging.FileHandler(config.log_file))
    logging.basicConfig(
        level=getattr(logging, config.log_level.upper(), logging.INFO),
        format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
        handlers=handlers,
    )


async def run() -> None:
    config = BotConfig.from_env()
    configure_logging(config)
    logger = logging.getLogger("martbot")
    notifier = TelegramNotifier(config)
    wallet = SolanaWallet(config)
    bot = MartingaleBot(config=config, wallet=wallet, notifier=notifier)

    loop = asyncio.get_running_loop()
    stop_event = asyncio.Event()
    for name in ("SIGINT", "SIGTERM"):
        try:
            loop.add_signal_handler(getattr(signal, name), stop_event.set)
        except (NotImplementedError, AttributeError):
            pass

    logger.info("MartBot starting | network=%s | dry_run=%s", config.network, config.dry_run)
    task = asyncio.create_task(bot.run())
    await stop_event.wait()
    logger.info("Shutdown requested")
    await bot.stop()
    await task
    logger.info("MartBot stopped safely")


if __name__ == "__main__":
    try:
        asyncio.run(run())
    except KeyboardInterrupt:
        pass
