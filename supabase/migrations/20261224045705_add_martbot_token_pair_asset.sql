/*
# Add token pair asset selection

1. Modified table
- `public.tokens.pair_asset`: optional quote-side asset selection for a token launch.
- Supported UI values are `MART`, `SOL`, `USDT`, and `CUSTOM`.
2. Security
- This is public launch metadata and uses the existing public token table access rules.
3. Important notes
- The column is nullable so existing tokens remain compatible.
- Custom base and quote mint values continue to use the existing pair mint columns.
*/

ALTER TABLE public.tokens
  ADD COLUMN IF NOT EXISTS pair_asset text;