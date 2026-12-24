# MartBot Martingale trader

MartBot is a guarded Python 3.11+ paper-trading bot for Solana. It uses the classic Martingale sizing rule: a loss doubles the next position and a win resets the position to the configured base size.

## Safety defaults

- Paper mode is enabled by default with `DRY_RUN=true`.
- The bot refuses trades above the configured wallet risk percentage.
- Consecutive loss, daily loss, total loss, slippage, and cooldown limits are enforced.
- State is saved to `martbot_state.json` so the current streak and next size survive a restart.
- Private keys are read from environment variables and never written to logs.
- Live signing is deliberately kept behind a deployment adapter. Complete wallet and risk checks before adding a signer for a dedicated trading wallet.

## Setup

1. Use Python 3.11 or newer.
2. Create a virtual environment and install the packages in `requirements.txt`.
3. Copy `.env.example` to `.env`.
4. Keep `SOLANA_NETWORK=devnet` and `DRY_RUN=true` while testing.
5. Add a target mint and strategy values.
6. Run `python main.py`.

For Telegram notifications, add the bot token and chat ID. Notifications are skipped when either value is empty.

## Strategy behavior

A paper cycle uses the current `next_size`. When a result is negative, the streak increases and the next size doubles. Any non-negative result resets the streak and next size to the base amount. The bot stops when the configured consecutive-loss, daily-loss, total-loss, wallet-risk, or maximum-size guardrail is reached.

## Jupiter integration

`jupiter.py` contains typed quote and swap HTTP helpers for Jupiter v6 with slippage protection and response validation. A live production adapter must deserialize and sign the returned transaction with the dedicated wallet, then confirm it through the configured Solana RPC before recording a result. Do not use a personal wallet or remove the safety checks.

## Operational checklist

- Start in devnet paper mode.
- Fund only a dedicated test wallet.
- Verify quote size, slippage, cooldown, and daily limits.
- Confirm the bot can stop with SIGINT and resumes state correctly.
- Keep the private key out of source control and never paste it into chat.
