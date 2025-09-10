-- Core tables for Crowd Conscious

create extension if not exists "uuid-ossp";
create extension if not exists postgis;

-- Users
create table if not exists users (
  id uuid primary key default uuid_generate_v4(),
  email text unique not null,
  name text,
  user_type text check (user_type in ('individual','brand','admin')) default 'individual',
  preferred_language text default 'en',
  preferred_currency text default 'USD',
  theme_preference text default 'light',
  created_at timestamptz default now()
);

-- Communities
create table if not exists communities (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text,
  location geography(point),
  location_name text,
  membership_type text check (membership_type in ('open','application','invite')) default 'open',
  core_values text[] not null,
  created_by uuid references users(id) on delete set null,
  created_at timestamptz default now()
);

-- Community Members
create table if not exists community_members (
  id uuid primary key default uuid_generate_v4(),
  community_id uuid references communities(id) on delete cascade,
  user_id uuid references users(id) on delete cascade,
  role text default 'member',
  voting_power int default 1,
  joined_at timestamptz default now(),
  unique (community_id, user_id)
);



