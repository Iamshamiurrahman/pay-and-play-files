create table public.payment_gateway_settings (

  id int primary key default 1 check (id = 1),

  enabled boolean not null default false,

  mode text not null default 'sandbox' check (mode in ('sandbox', 'live')),

  sandbox_merchant_id text not null default '',

  sandbox_password text not null default '',

  live_merchant_id text not null default '',

  live_password text not null default '',

  pay_with_charge boolean not null default false,

  updated_at timestamptz not null default now()

);

grant all on public.payment_gateway_settings to service_role;

alter table public.payment_gateway_settings enable row level security;

revoke all on public.payment_gateway_settings from anon, authenticated;

insert into public.payment_gateway_settings (id) values (1) on conflict (id) do nothing;

alter table public.orders

  add column payment_invoice text,

  add column gateway_method text,

  add column paid_at timestamptz;

create index orders_payment_invoice_idx on public.orders (payment_invoice);

create index orders_trx_id_lower_idx on public.orders (lower(trx_id));