-- Run once in Supabase Dashboard -> SQL Editor (safe to re-run).
-- Lets the owner delete products that appear in past orders (order history
-- keeps the product name and price) and delete orders.

alter table public.order_items alter column product_id drop not null;

alter table public.order_items
  drop constraint if exists order_items_product_id_fkey;

alter table public.order_items
  add constraint order_items_product_id_fkey
  foreign key (product_id) references public.products(id) on delete set null;

drop policy if exists "Owner can delete orders" on public.orders;
create policy "Owner can delete orders"
  on public.orders
  for delete
  to authenticated
  using (public.is_owner());
