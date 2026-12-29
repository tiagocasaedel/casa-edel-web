-- Mostrador (29/12/2026): pago, validez, precio a mano y presupuestos que arma Claude en el chat. Aplicada como mos_03_pago_y_presupuesto_del_chat.
alter table web_pedidos add column if not exists pago text not null default '' check (pago in ('', 'pagado', 'a_pagar', 'cuenta'));
alter table web_pedidos add column if not exists pago_medio text not null default '';
alter table web_pedidos add column if not exists validez_dias integer not null default 0 check (validez_dias between 0 and 90);

-- igual que _wp_items pero conserva 'pf' (precio puesto a mano). Solo la usa el personal: la web pública sigue con _wp_items.
create or replace function _mos_items(p jsonb) returns jsonb language sql immutable set search_path to 'public' as $f$
  select coalesce(jsonb_agg((_wp_items(jsonb_build_array(e)) -> 0) || case when e->>'pf' = 'true' then '{"pf":true}'::jsonb else '{}'::jsonb end order by i), '[]'::jsonb)
  from (select e, i from jsonb_array_elements(case when jsonb_typeof(p) = 'array' then p else '[]'::jsonb end) with ordinality t(e, i)
        where jsonb_array_length(_wp_items(jsonb_build_array(e))) = 1 order by i limit 80) s
$f$;

create or replace function _mos_json(w web_pedidos) returns jsonb language sql stable set search_path to 'public' as $f$
  select _wp_json(w, true)::jsonb || jsonb_build_object('letra', w.letra, 'cod_cliente', w.cod_cliente, 'envio', w.envio, 'envio_zona', w.envio_zona,
    'pago', w.pago, 'pago_medio', w.pago_medio, 'validez_dias', w.validez_dias)
$f$;

create or replace function mos_api(p_token text, p_accion text, p_args jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path to 'public' as $function$
declare u pre_usuarios; w web_pedidos; r jsonb; l text; c integer; q text; toks text[]; ev numeric; ez text; pg text;
begin
  u := _pre_sesion(p_token);
  if p_accion = 'inicio' then
    return jsonb_build_object(
      'usuario', jsonb_build_object('nombre', u.nombre, 'rol', u.rol, 'sucursal', u.sucursal_id),
      'condiciones', coalesce((select jsonb_agg(jsonb_build_object('letra', letra, 'tipo', tipo, 'pct', pct_descuento, 'dias', dias) order by tipo, pct_descuento)
                       from condiciones_venta where activa and letra <> 'Z' and tipo in ('CTD', 'VFF')), '[]'::jsonb),
      'zonas', coalesce((select jsonb_agg(jsonb_build_object('nombre', nombre, 'precio', precio) order by orden, nombre) from web_envio_zonas where activa), '[]'::jsonb));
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
             usuario, prueba, left(nota, 120) as nota, letra, cod_cliente, pago
        from web_pedidos where creado > now() - interval '120 days' order by creado desc limit 400) x), '[]'::jsonb);
  elsif p_accion = 'abrir' then
    select * into w from web_pedidos where numero = p_args->>'numero';
    if w.numero is null then return jsonb_build_object('error', 'no'); end if;
    return _mos_json(w);
  elsif p_accion = 'guardar' then
    l := upper(nullif(trim(coalesce(p_args->>'letra', '')), ''));
    if l is not null and not exists (select 1 from condiciones_venta where letra = l and activa and letra <> 'Z') then raise exception 'LETRA'; end if;
    c := case when coalesce(p_args->>'cod_cliente', '') ~ '^[0-9]{1,9}$' then (p_args->>'cod_cliente')::integer end;
    pg := coalesce(p_args->>'pago', '');
    if pg not in ('', 'pagado', 'a_pagar', 'cuenta') then raise exception 'PAGO'; end if;
    -- costo de envío: solo si la entrega es envío; se suma al total del pedido
    ev := case when coalesce(p_args->>'entrega', '') ilike 'env%' and coalesce(p_args->>'envio', '') ~ '^[0-9]{1,9}(\.[0-9]+)?$' then round((p_args->>'envio')::numeric, 2) else 0 end;
    ez := case when coalesce(p_args->>'entrega', '') ilike 'env%' then left(trim(coalesce(p_args->>'envio_zona', '')), 60) else '' end;
    r := wp_staff(p_token, 'guardar', p_args)::jsonb;
    if r ? 'error' then return r; end if;
    -- 'pago' y 'validez_dias' solo se tocan si vinieron (una pantalla vieja abierta no los borra)
    update web_pedidos set letra = l, cod_cliente = c, envio = ev, envio_zona = ez, items = _mos_items(p_args->'items'), total = _wp_total(items, descuento) + ev,
           pago = case when p_args ? 'pago' then pg else pago end,
           pago_medio = case when p_args ? 'pago' then case when pg = 'pagado' then left(coalesce(p_args->>'pago_medio', ''), 30) else '' end else pago_medio end,
           validez_dias = case when coalesce(p_args->>'validez_dias', '') ~ '^[0-9]{1,2}$' then least(90, (p_args->>'validez_dias')::integer) else validez_dias end
     where numero = r->>'numero' returning * into w;
    return _mos_json(w);
  end if;
  raise exception 'ACCION';
end $function$;

-- Lo usa Claude desde el chat (no desde la web): deja el presupuesto en Mostrador, "Para revisar".
-- p: {numero?, cliente, telefono, direccion, entrega, letra, nota, cod_cliente, validez_dias, descuento, items:[{alq, cant, precio, desc, unidad}]}
-- Solo artículos con código de Alquimia (decisión de Tiago, 29/12/2026). precio = unitario final a mano; si falta, sale del catálogo (o de lista 2 menos la letra).
create or replace function chat_presupuesto(p jsonb) returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare e jsonb; pr productos; v jsonb; rf record; a record; it jsonb; its jsonb := '[]'; lt text := upper(coalesce(nullif(p->>'letra', ''), 'P')); pct numeric; f numeric; q numeric; pu numeric; uu text; w web_pedidos; num text; ent text; d numeric := coalesce((p->>'descuento')::numeric, 0);
begin
  select pct_descuento into pct from condiciones_venta where letra = lt and activa and letra <> 'Z';
  if pct is null then raise exception 'LETRA %', lt; end if;
  f := (1 - pct / 100) / web_factor();
  for e in select x from jsonb_array_elements(p->'items') x loop
    q := (e->>'cant')::numeric; if q is null or q < 1 or q <> round(q) then raise exception 'CANTIDAD en %', e; end if;
    pr := null; v := null;
    if coalesce(e->>'alq', '') !~ '^[0-9]+$' or e->>'alq' = '1000' then raise exception 'Solo artículos con código de Alquimia: %', e; end if;
      select * into rf from crm_catalogo_ref where cod = (e->>'alq')::int limit 1;
      if rf.pid is not null then
        select * into pr from productos where id = rf.pid;
        if coalesce(rf.vk, '') <> '' and jsonb_typeof(pr.variantes) = 'array' then select x into v from jsonb_array_elements(pr.variantes) x where x->>'k' = rf.vk limit 1; end if;
      end if;
      select ar.descripcion, ar.codigo_proveedor, m.nombre marca, px.precio_con_iva into a from articulos ar left join marcas m on m.id = ar.marca_id
        left join precios px on px.articulo_id = ar.id and px.lista_id = (select id from listas_precios where codigo_alquimia = 2) where ar.codigo_alquimia = (e->>'alq')::int and ar.activo;
      if a.descripcion is null then raise exception 'No existe el código %', e->>'alq'; end if;
    pu := nullif(e->>'precio', '')::numeric;
    if pr.id is not null then
      uu := case when coalesce(v->>'l', '') ilike '%metro%' or (pr.unidad = 'm' and coalesce(v->>'l', '') !~* 'rollo|unidad') then 'm' else 'u' end;
      it := jsonb_build_object('id', pr.id, 'vk', coalesce(v->>'k', ''), 'vl', coalesce(v->>'l', ''), 'n', pr.nombre, 'b', coalesce(pr.marca, ''), 'k', coalesce(v->>'k', pr.codigo, ''), 'a', e->>'alq', 'u', uu, 'q', q,
        'p', round(coalesce(pu, coalesce((v->>'p')::numeric, pr.precio) * f), 2)) || case when pu is not null then '{"pf":true}'::jsonb else '{}'::jsonb end;
    else
      pu := coalesce(pu, a.precio_con_iva * (1 - pct / 100));
      if pu is null or coalesce(e->>'desc', a.descripcion) is null then raise exception 'Falta precio o nombre en %', e; end if;
      it := jsonb_build_object('id', 'suelto-' || (e->>'alq'), 'vk', '', 'vl', '', 'n', coalesce(e->>'desc', a.descripcion), 'b', coalesce(a.marca, ''),
        'k', coalesce(a.codigo_proveedor, ''), 'a', coalesce(e->>'alq', ''), 'u', case when e->>'unidad' = 'm' then 'm' else 'u' end, 'q', q, 'p', round(pu, 2), 'pf', true);
    end if;
    its := its || it;
  end loop;
  its := _mos_items(its); if jsonb_array_length(its) <> jsonb_array_length(p->'items') then raise exception 'Algún renglón no entró'; end if;
  ent := case when coalesce(p->>'entrega', '') ilike 'env%' then 'Envío a domicilio' else 'Retiro en el local' end;
  if coalesce(p->>'numero', '') <> '' then
    update web_pedidos set items = its, descuento = d, total = _wp_total(its, d) + envio, letra = lt, cliente = left(coalesce(p->>'cliente', cliente), 80), nota = left(coalesce(p->>'nota', nota), 500),
      validez_dias = coalesce((p->>'validez_dias')::int, validez_dias), actualizado = now(), historial = historial || jsonb_build_object('t', now(), 'u', 'Claude', 'a', 'editado')
     where numero = p->>'numero' and estado in ('nuevo', 'enviado') returning * into w;
    if w.numero is null then raise exception 'No existe o ya está confirmado: %', p->>'numero'; end if;
  else
    num := 'W-' || lpad(nextval('web_pedidos_seq')::text, 4, '0');
    insert into web_pedidos (numero, clave, origen, estado, items, descuento, total, cliente, telefono, direccion, entrega, nota, usuario, letra, cod_cliente, validez_dias, prueba, historial)
    values (num, encode(extensions.gen_random_bytes(8), 'hex'), 'mostrador', 'nuevo', its, d, _wp_total(its, d), left(coalesce(p->>'cliente', ''), 80), left(coalesce(p->>'telefono', ''), 30), left(coalesce(p->>'direccion', ''), 160), ent,
      left(coalesce(p->>'nota', ''), 500), 'Claude', lt, (p->>'cod_cliente')::int, coalesce((p->>'validez_dias')::int, 0), coalesce((p->>'prueba')::boolean, false), jsonb_build_array(jsonb_build_object('t', now(), 'u', 'Claude', 'a', 'creado')))
    returning * into w;
  end if;
  return jsonb_build_object('numero', w.numero, 'total', w.total, 'items', w.items);
end $function$;
revoke all on function chat_presupuesto(jsonb), _mos_items(jsonb), _mos_json(web_pedidos) from public, anon, authenticated;
