-- Aram Taj client accounts (phase 1: no checkout; sales close on WhatsApp).
-- Applied to the Supabase project "Aram Taj Vintage" (ref igurhopenvxzihrhgsou) on 28 nov 2026.
-- Aram updates reservation status and issues gift cards (code + balance) by hand in the
-- Supabase table editor; clients can never change those columns (column grants + RLS).

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text check (char_length(first_name) <= 80),
  last_name text check (char_length(last_name) <= 80),
  phone text check (char_length(phone) <= 40),
  city text check (char_length(city) <= 80),
  country text check (char_length(country) <= 80),
  lang text not null default 'en' check (lang in ('en', 'es')),
  circle_code text not null default 'CIRCLE10',
  notify_drops boolean not null default true,
  notify_wishlist boolean not null default true,
  notify_us_launch boolean not null default true,
  privacy_accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.wishlist_items (
  user_id uuid not null references auth.users (id) on delete cascade,
  handle text not null check (char_length(handle) <= 200),
  added_at timestamptz not null default now(),
  primary key (user_id, handle)
);

create type public.reservation_status as enum ('requested', 'reserved', 'purchased', 'cancelled');
create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  handle text not null check (char_length(handle) <= 200),
  sku text check (char_length(sku) <= 40),
  title text not null check (char_length(title) <= 300),
  image_url text check (char_length(image_url) <= 500),
  price_amount numeric(10, 2),
  currency text not null default 'USD' check (char_length(currency) = 3),
  intent text not null default 'buy' check (intent in ('buy', 'photos', 'question')),
  status public.reservation_status not null default 'requested',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index reservations_user_idx on public.reservations (user_id, created_at desc);

create type public.gift_card_status as enum ('requested', 'issued', 'cancelled');
create table public.gift_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  amount numeric(10, 2) not null check (amount > 0 and amount <= 10000),
  currency text not null default 'USD' check (char_length(currency) = 3),
  recipient_name text check (char_length(recipient_name) <= 120),
  recipient_email text check (char_length(recipient_email) <= 200),
  message text check (char_length(message) <= 500),
  status public.gift_card_status not null default 'requested',
  code text,
  balance numeric(10, 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index gift_cards_user_idx on public.gift_cards (user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.reservations enable row level security;
alter table public.gift_cards enable row level security;

create policy "own profile: read" on public.profiles for select to authenticated
  using ((select auth.uid()) = id);
create policy "own profile: update" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "own wishlist: read" on public.wishlist_items for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "own wishlist: add" on public.wishlist_items for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "own wishlist: remove" on public.wishlist_items for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "own reservations: read" on public.reservations for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "own reservations: create" on public.reservations for insert to authenticated
  with check ((select auth.uid()) = user_id and status = 'requested');

create policy "own gift cards: read" on public.gift_cards for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "own gift cards: request" on public.gift_cards for insert to authenticated
  with check ((select auth.uid()) = user_id and status = 'requested' and code is null and balance is null);

revoke all on public.profiles, public.wishlist_items, public.reservations, public.gift_cards from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (first_name, last_name, phone, city, country, lang, notify_drops, notify_wishlist, notify_us_launch, privacy_accepted_at, updated_at)
  on public.profiles to authenticated;
grant select, insert, delete on public.wishlist_items to authenticated;
grant select on public.reservations to authenticated;
grant insert (user_id, handle, sku, title, image_url, price_amount, currency, intent) on public.reservations to authenticated;
grant select on public.gift_cards to authenticated;
grant insert (user_id, amount, currency, recipient_name, recipient_email, message) on public.gift_cards to authenticated;

create schema if not exists private;
create or replace function private.touch_updated_at() returns trigger
  language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;
create trigger profiles_touch before update on public.profiles for each row execute function private.touch_updated_at();
create trigger reservations_touch before update on public.reservations for each row execute function private.touch_updated_at();
create trigger gift_cards_touch before update on public.gift_cards for each row execute function private.touch_updated_at();

create or replace function private.handle_new_user() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, first_name, last_name, lang, privacy_accepted_at)
  values (
    new.id,
    left(new.raw_user_meta_data ->> 'first_name', 80),
    left(new.raw_user_meta_data ->> 'last_name', 80),
    case when new.raw_user_meta_data ->> 'lang' = 'es' then 'es' else 'en' end,
    case when (new.raw_user_meta_data ->> 'privacy_accepted') = 'true' then now() else null end
  );
  return new;
end $$;
revoke all on function private.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();
