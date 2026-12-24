/*
# Create MartBot public market tables

1. New Tables
- `tokens`: public launchpad listings and their current bonding-curve metrics.
- `trades`: public buy/sell activity linked to a token.
2. Token columns
- `id`: stable UUID identifier.
- `mint`: Solana mint address shown to users.
- `name`, `symbol`, `description`: launch metadata.
- `creator`, `image_url`: public attribution and visual identity.
- `status`: bonding or graduated lifecycle state.
- `price_sol`, `market_cap_sol`, `volume_sol`: current market metrics.
- `holders`, `progress`, `change_24h`: feed and chart summary metrics.
- `created_at`: creation timestamp.
3. Trade columns
- `id`: stable UUID identifier.
- `token_id`: linked token.
- `side`: buy or sell.
- `sol_amount`, `token_amount`, `price_sol`: execution summary.
- `wallet`: public wallet label.
- `created_at`: activity timestamp.
4. Security
- Row level security is enabled on both tables.
- This is an intentionally public, no-sign-in market surface, so anonymous and authenticated users can read and write public market activity.
- CRUD policies are separate for each operation and grants are limited to the two API roles.
5. Important notes
- The UI's local curve simulator provides immediate interaction while the tables provide a durable public market record for a future on-chain indexer.
- No private keys, wallet secrets, or user profile data are stored here.
*/

CREATE TABLE IF NOT EXISTS public.tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mint text NOT NULL UNIQUE,
  name text NOT NULL,
  symbol text NOT NULL,
  description text NOT NULL DEFAULT '',
  creator text NOT NULL,
  image_url text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'bonding' CHECK (status IN ('bonding', 'graduated')),
  price_sol numeric NOT NULL DEFAULT 0,
  market_cap_sol numeric NOT NULL DEFAULT 0,
  volume_sol numeric NOT NULL DEFAULT 0,
  holders integer NOT NULL DEFAULT 0,
  progress numeric NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  change_24h numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.trades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_id uuid NOT NULL REFERENCES public.tokens(id) ON DELETE CASCADE,
  side text NOT NULL CHECK (side IN ('buy', 'sell')),
  sol_amount numeric NOT NULL CHECK (sol_amount > 0),
  token_amount numeric NOT NULL CHECK (token_amount > 0),
  price_sol numeric NOT NULL CHECK (price_sol > 0),
  wallet text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trades ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.tokens TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trades TO anon, authenticated;

DROP POLICY IF EXISTS "Public can read tokens" ON public.tokens;
CREATE POLICY "Public can read tokens" ON public.tokens FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Public can create tokens" ON public.tokens;
CREATE POLICY "Public can create tokens" ON public.tokens FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Public can update tokens" ON public.tokens;
CREATE POLICY "Public can update tokens" ON public.tokens FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Public can delete tokens" ON public.tokens;
CREATE POLICY "Public can delete tokens" ON public.tokens FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can read trades" ON public.trades;
CREATE POLICY "Public can read trades" ON public.trades FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Public can create trades" ON public.trades;
CREATE POLICY "Public can create trades" ON public.trades FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Public can update trades" ON public.trades;
CREATE POLICY "Public can update trades" ON public.trades FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Public can delete trades" ON public.trades;
CREATE POLICY "Public can delete trades" ON public.trades FOR DELETE TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS tokens_created_at_idx ON public.tokens (created_at DESC);
CREATE INDEX IF NOT EXISTS tokens_status_progress_idx ON public.tokens (status, progress DESC);
CREATE INDEX IF NOT EXISTS trades_token_created_at_idx ON public.trades (token_id, created_at DESC);