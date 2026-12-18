-- Página Mostrador (mostrador.html). Migración mos_01_mostrador_letra_cliente — PENDIENTE de aplicar (18/12/2026).
-- Solo suma: dos columnas a web_pedidos y una función nueva. No cambia wp_staff ni nada del Modo Casa Edel.
alter table public.web_pedidos add column if not exists letra text, add column if not exists cod_cliente integer;

create or replace function public.mos_api(p_token text, p_accion text, p_args jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare u pre_usuarios; w web_pedidos; r jsonb; l text; c integer; q text; toks text[];
begin
  u := _pre_sesion(p_token);
  if p_accion = 'inicio' then
    return jsonb_build_object(
      'usuario', jsonb_build_object('nombre', u.nombre, 'rol', u.rol, 'sucursal', u.sucursal_id),
      'condiciones', coalesce((select jsonb_agg(jsonb_build_object('letra', letra, 'tipo', tipo, 'pct', pct_descuento, 'dias', dias) order by tipo, pct_descuento)
                       from condiciones_venta where activa and letra <> 'Z' and tipo in ('CTD', 'VFF')), '[]'::jsonb));
  elsif p_accion = 'clientes' then
    q := lower(trim(coalesce(p_args->>'q', '')));
    if length(q) < 2 then return '[]'::jsonb; end if;
    toks := (select array_agg(t) from (select t from unnest(regexp_split_to_array(q, '\s+')) t where t <> '' limit 6) s);
    return coalesce((select jsonb_agg(x) from (
      select cl.codigo_alquimia as cod, cl.nombre, coalesce(cl.localidad, '') as localidad,
             coalesce(nullif(cl.whatsapp, ''), cl.telefono, '') as telefono,
             cv.letra, cv.tipo, cv.pct_descuento as pct
        from clientes cl left join condiciones_venta cv on cv.id = cl.condicion_venta_id
       where cl.activo and cl.codigo_alquimia is not null
         and (cl.codigo_alquimia::text = q or regexp_replace(coalesce(cl.nro_doc, ''), '\D', '', 'g') = nullif(regexp_replace(q, '\D', '', 'g'), '')
              or (select bool_and(lower(cl.nombre) like '%' || replace(replace(t, '%', ''), '_', '') || '%') from unnest(toks) t))
       order by (cl.codigo_alquimia::text = q) desc, (lower(cl.nombre) like toks[1] || '%') desc, cl.nombre
       limit 12) x), '[]'::jsonb);
  elsif p_accion = 'listar' then
    return coalesce((select jsonb_agg(x order by x.creado desc) from (
      select numero, estado, origen, cliente, telefono, entrega, total, descuento, jsonb_array_length(items) as n, creado, actualizado,
             usuario, prueba, left(nota, 120) as nota, letra, cod_cliente
        from web_pedidos where creado > now() - interval '120 days' order by creado desc limit 400) x), '[]'::jsonb);
  elsif p_accion = 'abrir' then
    select * into w from web_pedidos where numero = p_args->>'numero';
    if w.numero is null then return jsonb_build_object('error', 'no'); end if;
    return _wp_json(w, true)::jsonb || jsonb_build_object('letra', w.letra, 'cod_cliente', w.cod_cliente);
  elsif p_accion = 'guardar' then
    l := upper(nullif(trim(coalesce(p_args->>'letra', '')), ''));
    if l is not null and not exists (select 1 from condiciones_venta where letra = l and activa and letra <> 'Z') then raise exception 'LETRA'; end if;
    c := case when coalesce(p_args->>'cod_cliente', '') ~ '^[0-9]{1,9}$' then (p_args->>'cod_cliente')::integer end;
    r := wp_staff(p_token, 'guardar', p_args)::jsonb;
    if r ? 'error' then return r; end if;
    update web_pedidos set letra = l, cod_cliente = c where numero = r->>'numero' returning * into w;
    return _wp_json(w, true)::jsonb || jsonb_build_object('letra', w.letra, 'cod_cliente', w.cod_cliente);
  end if;
  raise exception 'ACCION';
end $function$;
revoke all on function public.mos_api(text, text, jsonb) from public;
grant execute on function public.mos_api(text, text, jsonb) to anon, authenticated;
