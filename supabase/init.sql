-- Supabase initial schema for AI Creative Studio

create table if not exists users (
  id text primary key,
  email text,
  name text,
  created_at timestamptz default now()
);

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

create table if not exists media_files (
  id text primary key,
  project_id text references projects(id),
  user_id text references users(id),
  filename text,
  url text,
  type text,
  metadata jsonb,
  created_at timestamptz default now()
);
