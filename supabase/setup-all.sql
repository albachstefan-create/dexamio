-- ============================================================
-- Dexamio — Komplettes Supabase-Setup für echte Probe-Accounts
-- Einmal im Supabase Dashboard → SQL Editor → New query ausführen.
-- Idempotent (kann bei Bedarf gefahrlos erneut ausgeführt werden).
-- ============================================================

-- 1. Tabelle für Benutzerprofile
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text,
  is_premium    boolean not null default false,
  premium_until timestamptz,
  created_at    timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "leer mi perfil" on public.profiles;
create policy "leer mi perfil"
  on public.profiles for select
  using (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Zugangscodes & zeitlich begrenzte Produkt-Freischaltungen (z. B. 30 Tage telc B1)
create table if not exists public.access_codes (
  code        text primary key,
  product     text not null check (product ~* '^[a-z0-9]+-[ABC][12]$'),
  days        int  not null default 30 check (days between 1 and 365),
  created_at  timestamptz not null default now(),
  redeemed_by uuid references auth.users (id) on delete set null,
  redeemed_at timestamptz
);

create table if not exists public.product_grants (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  product     text not null,
  expires_at  timestamptz not null,
  source_code text references public.access_codes (code),
  created_at  timestamptz not null default now()
);
create index if not exists product_grants_user_idx on public.product_grants (user_id, expires_at);

alter table public.access_codes   enable row level security;
alter table public.product_grants enable row level security;

drop policy if exists "own grants read" on public.product_grants;
create policy "own grants read"
  on public.product_grants for select
  using (auth.uid() = user_id);

-- Code erzeugen (nur im SQL-Editor als Admin):
--   select public.create_access_code('telc-B1', 30);
create or replace function public.create_access_code(p_product text, p_days int default 30)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text;
begin
  if p_product !~* '^[a-z0-9]+-[ABC][12]$' then
    raise exception 'invalid_product';
  end if;
  v_code := upper(p_product) || '-' || substr(upper(replace(gen_random_uuid()::text, '-', '')), 1, 10);
  insert into public.access_codes (code, product, days) values (v_code, p_product, p_days);
  return v_code;
end;
$$;
revoke all on function public.create_access_code(text, int) from public, anon, authenticated;

-- Code einlösen (eingeloggter Schüler unter Mein Konto)
create or replace function public.redeem_access_code(p_code text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid     uuid := auth.uid();
  v_row     public.access_codes%rowtype;
  v_expires timestamptz;
begin
  if v_uid is null then
    raise exception 'not_logged_in';
  end if;

  select * into v_row from public.access_codes
   where code = upper(trim(p_code))
   for update;

  if not found or v_row.redeemed_by is not null then
    raise exception 'invalid_code';
  end if;

  v_expires := now() + make_interval(days => v_row.days);

  update public.access_codes
     set redeemed_by = v_uid, redeemed_at = now()
   where code = v_row.code;

  insert into public.product_grants (user_id, product, expires_at, source_code)
  values (v_uid, v_row.product, v_expires, v_row.code);

  return json_build_object('product', v_row.product, 'expires_at', v_expires);
end;
$$;
revoke all on function public.redeem_access_code(text) from public, anon;
grant execute on function public.redeem_access_code(text) to authenticated;
