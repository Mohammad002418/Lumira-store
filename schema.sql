-- Lumira — Supabase schema  (شغّل هذا الملف كاملاً مرة واحدة في SQL Editor)
-- آمن لإعادة التشغيل: يستخدم IF NOT EXISTS / DROP POLICY IF EXISTS.

create extension if not exists pgcrypto;

-- ───────────────────────── Tables ─────────────────────────
create table if not exists public.orders (
  id               text primary key check (id ~ '^LMR-[A-Z0-9]{4,12}$'),
  device_id        text not null check (char_length(device_id) between 8 and 64),
  status           text not null default 'Processing Dispatch',
  total            numeric(12,2) not null check (total >= 0 and total < 10000000),
  items            jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 100),
  customer_name    text not null check (char_length(customer_name)    between 3 and 120),
  customer_address text not null check (char_length(customer_address) between 8 and 300),
  created_at       timestamptz not null default now()
);
-- (إذا كنت شغّلت نسخة قديمة من الملف فهذا السطر يحذف عمود الهاتف القديم)
alter table public.orders drop column if exists customer_phone;

create index if not exists orders_device_idx on public.orders (device_id, created_at desc);

create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  device_id  text check (char_length(device_id) <= 64),
  email      text not null check (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' and char_length(email) <= 200),
  message    text not null check (char_length(message) between 10 and 2000),
  created_at timestamptz not null default now()
);

create table if not exists public.notify_requests (
  id         uuid primary key default gen_random_uuid(),
  device_id  text not null check (char_length(device_id) between 8 and 64),
  product_id text not null check (char_length(product_id) between 1 and 80),
  created_at timestamptz not null default now(),
  unique (device_id, product_id)
);

-- ───────────────────── Row Level Security ─────────────────────
-- الزائر (anon) يستطيع الإضافة فقط. لا قراءة ولا تعديل ولا حذف من المتصفح.
alter table public.orders           enable row level security;
alter table public.contact_messages enable row level security;
alter table public.notify_requests  enable row level security;

drop policy if exists "anon can insert orders"   on public.orders;
drop policy if exists "anon can insert messages" on public.contact_messages;
drop policy if exists "anon can insert notify"   on public.notify_requests;

create policy "anon can insert orders"   on public.orders           for insert to anon with check (status = 'Processing Dispatch');
create policy "anon can insert messages" on public.contact_messages for insert to anon with check (true);
create policy "anon can insert notify"   on public.notify_requests  for insert to anon with check (true);

revoke all on public.orders, public.contact_messages, public.notify_requests from anon, authenticated;
grant insert on public.orders, public.contact_messages, public.notify_requests to anon;

-- ───────────────── "My Orders" بدون تسجيل دخول ─────────────────
-- يعيد فقط طلبات المعرّف (device_id) الذي يرسله المتصفح. بيانات العملاء الآخرين لا تظهر أبداً.
create or replace function public.get_my_orders(p_device_id text)
returns table (id text, created_at timestamptz, status text, total numeric, items jsonb)
language sql
security definer
set search_path = public
stable
as $$
  select o.id, o.created_at, o.status, o.total, o.items
  from public.orders o
  where o.device_id = p_device_id
    and char_length(p_device_id) >= 8
  order by o.created_at desc
  limit 50;
$$;

revoke all on function public.get_my_orders(text) from public;
grant execute on function public.get_my_orders(text) to anon;

-- ───────────── إدارة الطلبات (من لوحة Supabase → Table Editor) ─────────────
-- لتغيير حالة الطلب افتح جدول orders وعدّل عمود status (مثلاً: Shipped, Delivered).
