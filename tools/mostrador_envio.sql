-- 23/12/2026 — Mostrador: costo de envío por pedido y zonas (aplicado en Supabase desde el chat "pagina web").
alter table public.web_pedidos add column if not exists envio numeric not null default 0, add column if not exists envio_zona text not null default '';
create table if not exists public.web_envio_zonas (id serial primary key, nombre text not null unique, precio numeric not null check (precio >= 0), orden int not null default 0, activa boolean not null default true);
alter table public.web_envio_zonas enable row level security;
-- mos_api: 'inicio' devuelve además 'zonas' [{nombre, precio}]; 'abrir' y 'guardar' devuelven envio y envio_zona;
-- 'guardar' toma p_args.envio / envio_zona solo si la entrega es envío y deja total = _wp_total(items, descuento) + envio.
-- La definición completa vigente está en la base (pg_get_functiondef('public.mos_api(text,text,jsonb)'::regprocedure)).
