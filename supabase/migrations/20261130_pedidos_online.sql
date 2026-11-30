-- Web para consumidora (30/11): cada pago de 5 € (sesión de Stripe Checkout) da derecho a un análisis,
-- con hasta 3 intentos por si la foto sale mal. Aquí solo se guarda la referencia del pago y los intentos:
-- ni fotos, ni respuestas, ni puntuaciones.
create table if not exists public.pedidos_online (
  sesion text primary key check (sesion ~ '^cs_(test|live)_[A-Za-z0-9]{10,}$'),
  usos int not null default 0,
  creado timestamptz not null default now()
);
alter table public.pedidos_online enable row level security;
-- Sin políticas: nadie la lee ni la escribe directamente; solo las dos funciones de abajo.

create or replace function public.usar_pedido_online(p_sesion text)
returns int language sql security definer set search_path = '' as $$
  insert into public.pedidos_online (sesion, usos) values (p_sesion, 1)
  on conflict (sesion) do update set usos = public.pedidos_online.usos + 1
  returning usos
$$;

create or replace function public.usos_pedido_online(p_sesion text)
returns int language sql stable security definer set search_path = '' as $$
  select coalesce((select usos from public.pedidos_online where sesion = p_sesion), 0)
$$;

revoke all on function public.usar_pedido_online(text) from public;
revoke all on function public.usos_pedido_online(text) from public;
grant execute on function public.usar_pedido_online(text) to anon, authenticated;
grant execute on function public.usos_pedido_online(text) to anon, authenticated;
