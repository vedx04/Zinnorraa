-- =============================================================================
-- Zinnorraa — Supabase Schema, RLS Policies, Storage & create_order RPC
-- =============================================================================
-- BEFORE RUNNING THIS SCRIPT:
-- 1. Replace 'REPLACE_WITH_YOUR_OWNER_EMAIL@example.com' below with the exact
--    email address of your Supabase Auth owner account (matching OWNER_EMAIL
--    in .env.local and Vercel).
-- 2. In Supabase Dashboard -> Authentication -> Providers -> Email:
--    Disable public sign-ups ("Allow new users to sign up" = OFF) after
--    creating your single owner account.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- Owner helper function (edit the email below before running!)
-- -----------------------------------------------------------------------------
create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    auth.role() = 'authenticated'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = lower('zinnorafinejewels@gmail.com');
$$;

-- -----------------------------------------------------------------------------
-- Tables
-- -----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text not null check (char_length(btrim(description)) between 1 and 2500),
  price numeric(12, 2) not null check (price >= 0 and price <= 10000000),
  images text[] not null default '{}' check (cardinality(images) <= 10),
  category text not null check (char_length(btrim(category)) between 2 and 60),
  in_stock boolean not null default true,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists products_published_created_idx
  on public.products (is_published, created_at desc);

create index if not exists products_category_idx
  on public.products (category);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null check (char_length(btrim(customer_name)) between 2 and 100),
  phone text not null check (char_length(btrim(phone)) between 8 and 20),
  address text not null check (char_length(btrim(address)) between 10 and 500),
  notes text not null default '' check (char_length(notes) <= 400),
  total numeric(12, 2) not null check (total > 0),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'paid', 'shipped', 'delivered', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx
  on public.orders (created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  quantity integer not null check (quantity > 0 and quantity <= 20),
  price_at_purchase numeric(12, 2) not null check (price_at_purchase > 0)
);

create index if not exists order_items_order_id_idx
  on public.order_items (order_id);

-- -----------------------------------------------------------------------------
-- Row Level Security (RLS)
-- -----------------------------------------------------------------------------
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Products: anon reads published only; owner has full access
drop policy if exists "Public can view published products" on public.products;
create policy "Public can view published products"
  on public.products
  for select
  to anon, authenticated
  using (is_published = true or public.is_owner());

drop policy if exists "Owner can insert products" on public.products;
create policy "Owner can insert products"
  on public.products
  for insert
  to authenticated
  with check (public.is_owner());

drop policy if exists "Owner can update products" on public.products;
create policy "Owner can update products"
  on public.products
  for update
  to authenticated
  using (public.is_owner())
  with check (public.is_owner());

drop policy if exists "Owner can delete products" on public.products;
create policy "Owner can delete products"
  on public.products
  for delete
  to authenticated
  using (public.is_owner());

-- Orders: owner only (anon has NO direct select/insert/update/delete)
drop policy if exists "Owner can view orders" on public.orders;
create policy "Owner can view orders"
  on public.orders
  for select
  to authenticated
  using (public.is_owner());

drop policy if exists "Owner can update orders" on public.orders;
create policy "Owner can update orders"
  on public.orders
  for update
  to authenticated
  using (public.is_owner())
  with check (public.is_owner());

drop policy if exists "Owner can delete orders" on public.orders;
create policy "Owner can delete orders"
  on public.orders
  for delete
  to authenticated
  using (public.is_owner());

-- Order items: owner read only (written only by SECURITY DEFINER create_order)
drop policy if exists "Owner can view order items" on public.order_items;
create policy "Owner can view order items"
  on public.order_items
  for select
  to authenticated
  using (public.is_owner());

-- -----------------------------------------------------------------------------
-- Storage bucket "product-images": public read, owner-only write
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can read product images" on storage.objects;
create policy "Public can read product images"
  on storage.objects
  for select
  to public
  using (bucket_id = 'product-images');

drop policy if exists "Owner can upload product images" on storage.objects;
create policy "Owner can upload product images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'product-images' and public.is_owner());

drop policy if exists "Owner can update product images" on storage.objects;
create policy "Owner can update product images"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'product-images' and public.is_owner())
  with check (bucket_id = 'product-images' and public.is_owner());

drop policy if exists "Owner can delete product images" on storage.objects;
create policy "Owner can delete product images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'product-images' and public.is_owner());

-- -----------------------------------------------------------------------------
-- Secure Order Creation RPC (callable by anon / authenticated)
-- -----------------------------------------------------------------------------
create or replace function public.create_order(
  customer jsonb,
  items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
  v_phone text;
  v_address text;
  v_notes text;
  v_item jsonb;
  v_product_id uuid;
  v_quantity integer;
  v_product record;
  v_total numeric(12, 2) := 0;
  v_order_id uuid;
  v_order_number text;
  v_date_part text;
  v_rand_suffix text;
  v_chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_idx integer;
  v_attempt integer := 0;
  v_line_items jsonb := '[]'::jsonb;
  v_seen_products uuid[] := '{}';
begin
  if customer is null or jsonb_typeof(customer) <> 'object' then
    raise exception 'Invalid customer payload';
  end if;

  if items is null or jsonb_typeof(items) <> 'array' then
    raise exception 'Invalid items payload';
  end if;

  if jsonb_array_length(items) < 1 or jsonb_array_length(items) > 25 then
    raise exception 'Order must contain between 1 and 25 items';
  end if;

  v_name := btrim(coalesce(customer ->> 'name', ''));
  v_phone := btrim(coalesce(customer ->> 'phone', ''));
  v_address := btrim(coalesce(customer ->> 'address', ''));
  v_notes := left(btrim(coalesce(customer ->> 'notes', '')), 400);

  if char_length(v_name) < 2 or char_length(v_name) > 100 then
    raise exception 'Customer name must be between 2 and 100 characters';
  end if;

  if v_phone !~ '^[+\d\s()-]{8,20}$' then
    raise exception 'Please provide a valid phone number';
  end if;

  if char_length(v_address) < 10 or char_length(v_address) > 500 then
    raise exception 'Delivery address must be between 10 and 500 characters';
  end if;

  -- First pass: validate every item and compute authoritative server total
  for v_item in select * from jsonb_array_elements(items)
  loop
    if jsonb_typeof(v_item) <> 'object' then
      raise exception 'Each order item must be an object';
    end if;

    begin
      v_product_id := (v_item ->> 'product_id')::uuid;
    exception when others then
      raise exception 'Invalid product identifier';
    end;

    if v_product_id = any(v_seen_products) then
      raise exception 'Duplicate product in order items';
    end if;
    v_seen_products := array_append(v_seen_products, v_product_id);

    begin
      v_quantity := (v_item ->> 'quantity')::integer;
    exception when others then
      raise exception 'Invalid item quantity';
    end;

    if v_quantity < 1 or v_quantity > 20 then
      raise exception 'Item quantity must be between 1 and 20';
    end if;

    select id, name, price, in_stock, is_published
      into v_product
      from public.products
      where id = v_product_id;

    if not found then
      raise exception 'One or more products are no longer available';
    end if;

    if not v_product.is_published then
      raise exception 'Product "%" is not currently available', v_product.name;
    end if;

    if not v_product.in_stock then
      raise exception 'Product "%" is sold out', v_product.name;
    end if;

    if v_product.price <= 0 then
      raise exception 'Product "%" does not have a valid price yet', v_product.name;
    end if;

    v_total := v_total + round(v_product.price * v_quantity, 2);

    v_line_items := v_line_items || jsonb_build_array(
      jsonb_build_object(
        'product_id', v_product.id,
        'product_name', v_product.name,
        'quantity', v_quantity,
        'price_at_purchase', v_product.price
      )
    );
  end loop;

  if v_total <= 0 then
    raise exception 'Calculated order total must be positive';
  end if;

  -- Generate readable unique order number (ZN-YYYYMMDD-XXXX)
  v_date_part := to_char(now() at time zone 'Asia/Kolkata', 'YYYYMMDD');
  loop
    v_attempt := v_attempt + 1;
    v_rand_suffix := '';
    for v_idx in 1..4 loop
      v_rand_suffix := v_rand_suffix || substr(v_chars, 1 + floor(random() * length(v_chars))::integer, 1);
    end loop;
    v_order_number := 'ZN-' || v_date_part || '-' || v_rand_suffix;

    begin
      insert into public.orders (
        order_number,
        customer_name,
        phone,
        address,
        notes,
        total,
        status
      ) values (
        v_order_number,
        v_name,
        v_phone,
        v_address,
        v_notes,
        v_total,
        'pending'
      )
      returning id into v_order_id;
      exit;
    exception when unique_violation then
      if v_attempt >= 8 then
        raise exception 'Could not allocate unique order reference';
      end if;
    end;
  end loop;

  insert into public.order_items (
    order_id,
    product_id,
    product_name,
    quantity,
    price_at_purchase
  )
  select
    v_order_id,
    (elem ->> 'product_id')::uuid,
    elem ->> 'product_name',
    (elem ->> 'quantity')::integer,
    (elem ->> 'price_at_purchase')::numeric(12, 2)
  from jsonb_array_elements(v_line_items) as elem;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'total', v_total,
    'items', v_line_items
  );
end;
$$;

revoke all on function public.create_order(jsonb, jsonb) from public;
grant execute on function public.create_order(jsonb, jsonb) to anon, authenticated;
