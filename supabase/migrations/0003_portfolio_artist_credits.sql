alter table public.portfolio_items
  add column if not exists artist_credit text not null default '';
