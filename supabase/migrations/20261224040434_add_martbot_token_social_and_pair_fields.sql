/*
# Add token social and pair settings

1. Modified table
- `public.tokens.website_url`: optional project website.
- `public.tokens.twitter_url`: optional X/Twitter profile or post link.
- `public.tokens.telegram_url`: optional Telegram community link.
- `public.tokens.pair_base_mint`: optional custom base mint for the trading pair.
- `public.tokens.pair_quote_mint`: optional custom quote mint for the trading pair.
2. Security
- Existing public market CRUD grants and policies remain in place because these are public launch metadata fields.
- No private wallet or account information is stored.
3. Important notes
- Existing tokens remain valid because all new fields are nullable.
- The creation screen validates web links as HTTP(S) URLs before adding a token.
*/

ALTER TABLE public.tokens
  ADD COLUMN IF NOT EXISTS website_url text,
  ADD COLUMN IF NOT EXISTS twitter_url text,
  ADD COLUMN IF NOT EXISTS telegram_url text,
  ADD COLUMN IF NOT EXISTS pair_base_mint text,
  ADD COLUMN IF NOT EXISTS pair_quote_mint text;