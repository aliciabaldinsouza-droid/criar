Supabase setup for AI Creative Studio

1) Create a new project on https://app.supabase.com
   - Note the `SUPABASE_URL` and `SUPABASE_KEY` (service role key recommended for migration only)

2) Create tables (SQL) in Supabase SQL editor:

-- users
create table if not exists users (
  id text primary key,
  email text,
  name text,
  created_at timestamptz default now()
);

-- projects
create table if not exists projects (
  id text primary key,
  title text,
  owner text references users(id),
  type text,
  data jsonb,
  media jsonb,
  videoPath text,
  created_at timestamptz default now()
);

3) Set env vars in your local `.env.local` or deployment:

SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_service_role_key

4) To migrate existing Mongo data to Supabase (optional):

- Ensure `MONGO_URI` is set in env
- Install dependencies: `npm install @supabase/supabase-js mongoose`
- Run: `node scripts/migrate-to-supabase.js`

5) Use `lib/supabase.js` to interact with Supabase from server-side code.

Notes:
- Do NOT commit your Supabase service role key to GitHub. Use environment variables in CI/deployment.
- For production, configure Row Level Security and appropriate policies.
