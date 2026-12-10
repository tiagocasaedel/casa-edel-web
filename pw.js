/* Pedidos web de Casa Edel: el carrito como presupuesto editable.
   - el cliente toca "Pedir por WhatsApp": el pedido se guarda con un número (W-0001…)
   - Modo Casa Edel (nombre + PIN): lista de pedidos, carrito editable, mandar al cliente
   - el cliente abre su link (#pedido=W-0001&k=clave): fotos, precios de hoy, total
   Nada de esto toca Alquimia. */
(() => {
'use strict';
const CE = window.CE; if (!CE) return;
const { money, esc, BY } = CE;
const $ = s => document.querySelector(s);
const CFG = window.CE_CONFIG || {};
const PRUEBA = /prueba\.html$/.test(location.pathname);
const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const ls = { get(k, d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } }, set(k, v){ try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

function rpc(fn, body, ms = 9000){
  return fetch(CFG.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/' + fn, { method:'POST', headers:{ apikey: CFG.supabaseKey, Authorization:'Bearer ' + CFG.supabaseKey, 'Content-Type':'application/json' }, body: JSON.stringify(body || {}), signal: AbortSignal.timeout(ms) })
    .then(async r => { const j = await r.json().catch(() => null); if (!r.ok) throw new Error((j && j.message) || 'error'); return j; });
}

/* ---------- artículos: del catálogo al pedido guardado y de vuelta ---------- */
function toItem(p, v, q){
  const vv = p.v ? p.v[v] : null;
  return { id:p.id, vk:vv ? vv.k || '' : '', vl:vv ? vv.l : '', n:p.n, b:p.b || '', k:(vv ? vv.k : p.k) || '', a:(vv ? vv.a : p.a) || '', u:CE.unitOf(p, v), q, p:CE.priceOf(p, v) };
}
/* el precio siempre es el de hoy: se busca el producto (y su variante) en el catálogo actual */
function resolve(it){
  const p = BY.get(it.id); if (!p) return null;
  if (!p.v) return { p, v:0 };
  let v = p.v.findIndex(x => x.l === it.vl && (x.k || '') === (it.vk || ''));
  if (v < 0) v = p.v.findIndex(x => x.l === it.vl);
  if (v < 0 && it.vk) v = p.v.findIndex(x => x.k === it.vk);
  return v < 0 ? null : { p, v };
}
const priceNow = it => { const r = resolve(it); return r ? CE.priceOf(r.p, r.v) : Number(it.p) || 0; };
const subtotal = items => items.reduce((s, it) => s + priceNow(it) * it.q, 0);
const unitWord = it => it.u === 'm' ? 'el metro' : /rollo/i.test(it.vl || '') ? 'el rollo' : 'c/u';
const qtyWord = it => it.u === 'm' ? `${it.q} m` : /rollo/i.test(it.vl || '') ? `${it.q} ${it.q === 1 ? 'rollo' : 'rollos'}` : `${it.q} u.`;
function thumb(it){
  const r = resolve(it), st = r ? CE.phV(r.p, r.v) : '';
  return `<div class="th">${st ? `<span class="ph" style="${st}"></span>` : ''}</div>`;
}
function ago(iso){
  const m = Math.max(0, (Date.now() - Date.parse(iso)) / 60000);
  if (m < 1) return 'recién'; if (m < 60) return `hace ${Math.round(m)} min`; if (m < 1440) return `hace ${Math.round(m / 60)} h`;
  if (m < 2880) return 'ayer'; return new Date(iso).toLocaleDateString('es-AR', { day:'numeric', month:'short' });
}
/* WhatsApp se abre después de guardar: la pestaña se pide en el toque (si no, el navegador la bloquea) y se le da la dirección después */
function preOpen(){ let w = null; try { w = window.open('', '_blank'); if (w) w.document.write('<p style="font:16px system-ui;padding:24px">Abriendo WhatsApp…</p>'); } catch {} return w; }
function goTo(w, url){ if (w && !w.closed){ try { w.location.replace(url); return; } catch {} } location.href = url; }

/* ---------- 1. el cliente pide por WhatsApp ---------- */
let saved = ls.get('ce-pw', null);   // { n, k, t }
if (!saved || typeof saved.n !== 'string' || Date.now() - saved.t > 864e5) saved = null;
let sending = false;
async function send(){
  if (sending) return; sending = true;
  const w = preOpen();
  const cart = CE.cart(), who = CE.who();
  const items = cart.map(l => toItem(BY.get(l.id), l.v, l.q));
  let num = '';
  try {
    const r = await rpc('wp_cliente_guardar', { p_numero: saved ? saved.n : null, p_clave: saved ? saved.k : null,
      p_data: { items, cliente: who.name.trim(), entrega: who.mode, nota: who.note.trim(), prueba: PRUEBA } }, 4500);
    if (r && r.numero){ num = r.numero; saved = { n:r.numero, k:r.clave, t:Date.now() }; ls.set('ce-pw', saved); }
  } catch {}
  /* si la base no contesta, el pedido sale igual, sin número */
  sending = false;
  goTo(w, CE.waLink(CE.orderText(num)));
}
const num = () => saved ? saved.n : '';

/* ---------- 3. el cliente abre su link ---------- */
function dialog(id){
  let d = document.getElementById(id);
  if (!d){ d = document.createElement('dialog'); d.id = id; document.body.appendChild(d); /* los toques de acá adentro no llegan a los botones de la web (comparten nombres de data-*) */
    d.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('[data-pwclose]')) d.close(); }); }
  return d;
}
function linesHTML(items){
  return `<ul class="lines">${items.map(it => {
    const r = resolve(it), pr = priceNow(it);
    return `<li class="line">${thumb(it)}<div><p class="nm">${esc(it.n)}</p><p class="vr">${esc([it.b, it.vl].filter(Boolean).join(' · '))}</p>
      ${r ? '' : '<span class="gone">Precio a confirmar</span>'}
      <div class="sub"><span>${qtyWord(it)} × ${money(pr)} ${unitWord(it)}</span><b>${money(pr * it.q)}</b></div></div></li>`;
  }).join('')}</ul>`;
}
function totalsHTML(items, desc){
  const s = subtotal(items), off = s * (desc || 0) / 100;
  return `<div class="pw-tot">${desc > 0 ? `<div><span>Subtotal</span><span class="num">${money(s)}</span></div><div class="off"><span>Descuento ${String(desc).replace('.', ',')}%</span><span class="num">− ${money(off)}</span></div>` : ''}
    <div class="big"><span>Total</span><b>${money(s - off)}</b></div></div>`;
}
async function openView(numero, clave){
  const d = dialog('pwView');
  d.innerHTML = `<div class="pw"><div class="pw-head"><h2>Tu pedido <span class="num">${esc(numero)}</span></h2><p>Electricidad Casa Edel</p></div>
    <button class="x" type="button" data-pwclose aria-label="Cerrar">${X}</button><div class="pw-body"><div class="pw-msg">Cargando tu pedido…</div></div></div>`;
  if (!d.open) d.showModal();
  let o = null;
  try { o = await rpc('wp_cliente_ver', { p_numero: numero, p_clave: clave }); } catch {}
  const body = d.querySelector('.pw-body');
  if (!o || o.error){
    body.innerHTML = `<div class="pw-msg"><h3>No pudimos abrir este pedido</h3><p>Revisá que el link esté completo o pedinos que te lo mandemos de nuevo.</p>
      <p><a class="btn btn-wa" href="${CE.waLink('Hola Casa Edel! No puedo abrir el link de mi pedido ' + numero + '.')}" target="_blank" rel="noopener">Escribinos por WhatsApp</a></p></div>`;
    return;
  }
  const tot = subtotal(o.items) * (1 - (o.descuento || 0) / 100);
  const hoy = new Date().toLocaleDateString('es-AR', { day:'numeric', month:'long' });
  d.querySelector('.pw-head p').textContent = (o.cliente ? o.cliente + ' · ' : '') + `${o.items.length} ${o.items.length === 1 ? 'artículo' : 'artículos'} · precios del ${hoy}`;
  body.innerHTML = `${o.estado === 'confirmado' ? '<p><span class="pw-tag confirmado">Pedido confirmado</span></p>' : ''}
    ${linesHTML(o.items)}${totalsHTML(o.items, Number(o.descuento) || 0)}
    ${o.entrega ? `<p class="pw-fine"><b>Entrega:</b> ${esc(o.entrega)}</p>` : ''}${o.nota ? `<p class="pw-fine"><b>Nota:</b> ${esc(o.nota)}</p>` : ''}
    <p class="pw-fine">Precios de hoy, con IVA. El stock se confirma al cerrar el pedido.</p>`;
  const yes = `¡Hola Casa Edel! *Lo quiero*: confirmo el pedido web *${o.numero}*.\nTotal: ${money(tot)}`;
  const chg = `¡Hola Casa Edel! Sobre el pedido web *${o.numero}*, quiero cambiar algo:\n`;
  d.querySelector('.pw').insertAdjacentHTML('beforeend', `<div class="pw-foot"><div class="two">
    <a class="btn btn-out" href="${CE.waLink(chg)}" target="_blank" rel="noopener">Quiero cambiar algo</a>
    <a class="btn btn-ok" href="${CE.waLink(yes)}" target="_blank" rel="noopener">Lo quiero</a></div></div>`);
}
function fromHash(){
  const m = (window.CE_HASH || location.hash || '').match(/^#pedido=(W-\d{1,8})&k=([a-f0-9]{8,40})$/i);
  if (!m) return;
  try { history.replaceState(null, '', location.pathname + location.search + `#pedido=${m[1]}&k=${m[2]}`); } catch {}
  openView(m[1].toUpperCase(), m[2].toLowerCase());
}

/* ---------- 2. Modo Casa Edel ---------- */
let ses = ls.get('ce-edel', null);   // { token, nombre }
if (!ses || typeof ses.token !== 'string') ses = null;
const S = { view:'list', orders:[], stats:[], filter:'nuevo', ed:null, repl:-1, busy:false };
const ESTADOS = { nuevo:'Nuevo', enviado:'Enviado al cliente', confirmado:'Confirmado', perdido:'Perdido' };
async function staff(accion, args){
  try { return await rpc('wp_staff', { p_token: ses.token, p_accion: accion, p_args: args || {} }); }
  catch (e){ if (/SESION/.test(e.message)){ ses = null; ls.set('ce-edel', null); pill(); S.view = 'login'; render(); } throw e; }
}
function pill(){
  let b = $('#pwPill');
  if (!ses){ if (b) b.remove(); return; }
  if (!b){ b = document.createElement('button'); b.id = 'pwPill'; b.type = 'button'; b.className = 'pw-pill'; document.body.appendChild(b); b.addEventListener('click', openStaff); }
  const n = S.orders.filter(o => o.estado === 'nuevo').length;
  b.innerHTML = 'Modo Casa Edel' + (n ? `<b>${n}</b>` : '');
}
async function openStaff(){
  const d = dialog('pwStaff');
  if (!d.dataset.on){ d.dataset.on = 1; d.addEventListener('click', onClick); d.addEventListener('input', onInput); d.addEventListener('change', onChange); d.addEventListener('submit', onSubmit);
    d.addEventListener('cancel', e => { if (S.view === 'edit' && S.ed.dirty && !confirmLeave()) e.preventDefault(); }); }
  S.view = ses ? 'list' : 'login'; render();
  if (!d.open) d.showModal();
  if (ses) refresh(); else loadUsers();
}
let USERS = [];
async function loadUsers(){ try { USERS = await rpc('wp_usuarios'); } catch { USERS = []; } if (S.view === 'login') render(); }
async function refresh(){
  try { const [o, st] = await Promise.all([staff('listar'), staff('stats')]); S.orders = o || []; S.stats = st || []; } catch { return; }
  pill(); if (S.view === 'list') render();
}
const confirmLeave = () => { if (!S.leaveAsk){ S.leaveAsk = true; CE.toast('Hay cambios sin guardar. Tocá de nuevo para salir sin guardar.'); setTimeout(() => S.leaveAsk = false, 4000); return false; } S.leaveAsk = false; return true; };

function shell(title, sub, body, foot){
  return `<div class="pw"><div class="pw-head"><h2>${title}</h2><p>${sub}</p></div><button class="x" type="button" data-act="close" aria-label="Cerrar">${X}</button>
    <div class="pw-body">${body}</div>${foot ? `<div class="pw-foot">${foot}</div>` : ''}</div>`;
}
function render(){
  const d = $('#pwStaff'); if (!d) return;
  const keep = d.querySelector('.pw-body') ? d.querySelector('.pw-body').scrollTop : 0;
  d.innerHTML = S.view === 'login' ? loginHTML() : S.view === 'edit' ? editHTML() : listHTML();
  if (S.view === 'edit'){ d.querySelector('.pw-body').scrollTop = keep; renderResults(); }
}
function loginHTML(){
  return shell('Modo Casa Edel', 'Para el equipo: pedidos web y carritos de mostrador', `<form class="pw-login" id="pwLogin">
    <label>Tu nombre<select id="pwUser" required>${USERS.length ? USERS.map(u => `<option>${esc(u)}</option>`).join('') : '<option value="">Cargando…</option>'}</select></label>
    <label>PIN<input id="pwPin" type="password" inputmode="numeric" autocomplete="off" maxlength="12" required></label>
    <p class="pw-err" id="pwErr"></p><button class="btn btn-go" type="submit">Entrar</button>
    <p class="pw-fine">Es el mismo nombre y PIN que usás en cobranzas y pedidos.</p></form>`);
}
function listHTML(){
  const cnt = e => S.orders.filter(o => o.estado === e).length;
  const rows = S.orders.filter(o => S.filter === 'todos' || o.estado === S.filter);
  const mes = new Date().toLocaleDateString('sv-SE', { timeZone:'America/Argentina/Buenos_Aires' }).slice(0, 7);
  const m = S.stats.find(x => x.mes === mes) || { web:0, web_conf:0, mostrador:0, mostrador_conf:0, monto_conf:0 };
  const pct = (a, b) => b ? Math.round(a * 100 / b) + '%' : '—';
  const mname = k => { const [y, mm] = k.split('-'); return new Date(y, mm - 1, 1).toLocaleDateString('es-AR', { month:'long', year:'numeric' }); };
  return shell('Pedidos web', `${esc(ses.nombre)} · <button class="pw-edel" type="button" data-act="logout">Salir</button>`, `
    <div class="pw-stats"><div><b>${m.web}</b><span>pedidos web este mes</span></div><div><b>${m.web_conf}</b><span>confirmados (${pct(m.web_conf, m.web)})</span></div><div><b>${money(m.monto_conf)}</b><span>confirmado este mes</span></div></div>
    ${S.stats.length ? `<details class="pw-months"><summary>Ver mes por mes</summary><table><tr><th>Mes</th><th>Web</th><th>Confirmados</th><th>Perdidos</th><th>Mostrador</th><th>$ confirmado</th></tr>
      ${S.stats.map(x => `<tr><td>${mname(x.mes)}</td><td>${x.web}</td><td>${x.web_conf} (${pct(x.web_conf, x.web)})</td><td>${x.web_perd}</td><td>${x.mostrador}</td><td>${money(x.monto_conf)}</td></tr>`).join('')}</table></details>` : ''}
    <div class="pw-top"><div class="pw-chips">${[['nuevo','Nuevos'],['enviado','Enviados'],['confirmado','Confirmados'],['perdido','Perdidos'],['todos','Todos']].map(([k, l]) =>
      `<button type="button" data-filter="${k}" aria-pressed="${S.filter === k}">${l}${k !== 'todos' ? ' · ' + cnt(k) : ''}</button>`).join('')}</div>
      <button class="btn btn-go" type="button" data-act="new">+ Carrito de mostrador</button></div>
    ${rows.length ? `<ul class="pw-list">${rows.map(o => `<li><button class="pw-row" type="button" data-open="${esc(o.numero)}">
      <span class="n">${esc(o.numero)}</span><span class="who">${esc(o.cliente || 'Sin nombre')} <small>· ${o.n} ${o.n === 1 ? 'artículo' : 'artículos'}</small></span><span class="t">${money(o.total)}</span>
      <span class="meta"><span class="pw-tag ${o.estado}">${ESTADOS[o.estado]}</span>${o.origen === 'mostrador' ? '<span class="pw-tag most">Mostrador</span>' : ''}${o.prueba ? '<span class="pw-tag test">Prueba</span>' : ''}
        <span>${ago(o.creado)}</span>${o.entrega ? `<span>${esc(o.entrega)}</span>` : ''}${o.estado === 'enviado' ? `<span>${o.visto_cliente ? '✓ el cliente lo abrió' : 'todavía no lo abrió'}</span>` : ''}${o.usuario ? `<span>${esc(o.usuario)}</span>` : ''}</span>
      </button></li>`).join('')}</ul>` : `<div class="pw-msg"><h3>No hay pedidos acá</h3><p>Cuando un cliente toque “Pedir por WhatsApp” en la web, aparece en Nuevos.</p></div>`}`);
}
function editHTML(){
  const e = S.ed, s = subtotal(e.items);
  const lines = e.items.map((it, i) => {
    const r = resolve(it), pr = priceNow(it), was = Number(it.p0);
    return `<li class="line">${thumb(it)}<div><p class="nm">${esc(it.n)}</p><p class="vr">${esc(it.b)}${it.a ? ` · Cód. ${esc(it.a)}` : it.k ? ` · ${esc(it.k)}` : ''}</p>
      ${r && r.p.v && r.p.v.length > 1 ? `<select data-var="${i}" aria-label="Variante">${r.p.v.map((v, j) => `<option value="${j}"${j === r.v ? ' selected' : ''}>${esc(v.l)} · ${money(v.p)}</option>`).join('')}</select>` : it.vl ? `<p class="vr">${esc(it.vl)}</p>` : ''}
      ${r ? '' : '<span class="gone">Ya no está en la web: reemplazalo o sacalo</span>'}
      <div class="ctl"><div class="step" role="group" aria-label="Cantidad"><button type="button" data-dec="${i}" aria-label="Quitar uno">−</button><input class="num" size="4" inputmode="numeric" value="${it.q}" data-q="${i}" aria-label="Cantidad"><button type="button" data-inc="${i}" aria-label="Sumar uno">+</button></div>
        <span class="was">${money(pr)} ${unitWord(it)}${was && Math.round(was) !== Math.round(pr) ? ` · al pedir: ${money(was)}` : ''}</span><span class="lt">${money(pr * it.q)}</span></div>
      <div class="acts"><button class="lk" type="button" data-repl="${i}">Reemplazar por otro</button><button class="lk red" type="button" data-rm="${i}">Quitar</button></div></div></li>`;
  }).join('');
  const link = e.numero ? linkOf(e) : '';
  return shell(e.numero ? `Pedido <span class="num">${esc(e.numero)}</span>` : 'Carrito nuevo', e.numero ? `<span class="pw-tag ${e.estado}">${ESTADOS[e.estado]}</span> ${e.origen === 'mostrador' ? 'Mostrador' : 'Pedido web'} · ${ago(e.creado)}${e.visto_cliente ? ' · el cliente lo abrió' : ''}` : 'Para un cliente del mostrador', `
    <button class="pw-back" type="button" data-act="back">← Volver a la lista</button>
    <div class="pw-grid"><label>Cliente<input type="text" data-f="cliente" maxlength="80" value="${esc(e.cliente)}" placeholder="Nombre"></label>
      <label>WhatsApp del cliente (opcional)<input type="tel" data-f="telefono" maxlength="30" value="${esc(e.telefono)}" placeholder="342 5…"></label>
      <div class="wide"><div class="seg" role="radiogroup" aria-label="Entrega">${['Retiro en el local', 'Envío a domicilio'].map(m => `<button type="button" role="radio" aria-checked="${e.entrega === m}" data-ent="${m}">${m}</button>`).join('')}</div></div>
      <label class="wide">Nota<textarea data-f="nota" rows="2" maxlength="500">${esc(e.nota)}</textarea></label></div>
    <h3 class="pw-h">Artículos (${e.items.length})</h3>
    ${e.items.length ? `<ul class="lines">${lines}</ul>` : '<p class="pw-fine">Todavía no hay artículos: buscá abajo para agregar.</p>'}
    <h3 class="pw-h">${S.repl > -1 ? 'Reemplazar' : 'Agregar producto'}</h3>
    ${S.repl > -1 && e.items[S.repl] ? `<div class="pw-repl"><span>Elegí el reemplazo de <b>${esc(e.items[S.repl].n)}</b> (se mantiene la cantidad)</span><button class="lk" type="button" data-act="norepl">Cancelar</button></div>` : ''}
    <div class="pw-add"><input type="search" id="pwQ" placeholder="Buscar por nombre, marca o código" autocomplete="off" value="${esc(S.q || '')}"><ul class="pw-res" id="pwRes"></ul></div>
    <div class="pw-disc"><label for="pwDisc">Descuento extra (%)</label><input id="pwDisc" type="number" min="0" max="100" step="0.5" inputmode="decimal" value="${e.descuento || ''}" placeholder="0"></div>
    <div id="pwTot">${totalsHTML(e.items, e.descuento)}</div>
    <p class="pw-fine">Precios de hoy de la web. Nada se carga en Alquimia: eso se hace a mano cuando el cliente confirma.</p>
    ${e.numero ? `<h3 class="pw-h">Estado</h3><div class="pw-estado">${Object.keys(ESTADOS).map(k => `<button class="btn ${e.estado === k ? 'btn-go' : 'btn-quiet'}" type="button" data-estado="${k}">${ESTADOS[k]}</button>`).join('')}</div>
      <h3 class="pw-h">Link del cliente</h3><div class="pw-link">${esc(link)}</div>
      <div class="pw-estado"><button class="btn btn-quiet" type="button" data-act="copylink">Copiar link</button><button class="btn btn-quiet" type="button" data-act="copycodes">Copiar lista con códigos (para Alquimia)</button>${e.prueba ? '<button class="btn btn-quiet" type="button" data-act="delprueba">Borrar pedido de prueba</button>' : ''}</div>` : ''}`,
    `<div class="two"><button class="btn btn-out" type="button" data-act="save"${e.items.length ? '' : ' disabled'}>${e.dirty || !e.numero ? 'Guardar' : 'Guardado ✓'}</button>
      <button class="btn btn-ok" type="button" data-act="sendc"${e.items.length ? '' : ' disabled'}>Mandar al cliente</button></div>`);
}
const linkOf = e => `${location.origin}${location.pathname}#pedido=${e.numero}&k=${e.clave}`;
function renderResults(){
  const ul = $('#pwRes'); if (!ul) return;
  const q = (S.q || '').trim();
  if (q.length < 2){ ul.innerHTML = ''; return; }
  const toks = CE.qToks(q);
  const res = CE.P().filter(p => CE.matchQ(p, toks)).map(p => [CE.qScore(p, toks), p]).sort((a, b) => a[0] - b[0] || a[1].o - b[1].o).slice(0, 8).map(x => x[1]);
  ul.innerHTML = res.length ? res.map(p => `<li><div class="th">${CE.phV(p, 0) ? `<span class="ph" style="${CE.phV(p, 0)}"></span>` : ''}</div>
    <div><p class="nm">${esc(p.n)}</p><div class="pr"><span>${esc(p.b)}</span>${p.v ? `<select data-rv="${esc(p.id)}" aria-label="Variante">${p.v.map((v, j) => `<option value="${j}">${esc(v.l)} · ${money(v.p)}</option>`).join('')}</select>` : `<b>${money(p.p)}</b>`}</div></div>
    <button class="btn btn-go" type="button" data-pick="${esc(p.id)}">${S.repl > -1 ? 'Usar' : 'Agregar'}</button></li>`).join('') : '<li style="grid-template-columns:1fr"><span class="pw-fine" style="margin:0">Sin resultados</span></li>';
}
function touch(){ S.ed.dirty = true; }
function fromOrder(o){
  return { numero:o.numero, clave:o.clave, estado:o.estado, origen:o.origen, cliente:o.cliente || '', telefono:o.telefono || '', entrega:o.entrega || 'Retiro en el local', nota:o.nota || '',
    descuento:Number(o.descuento) || 0, creado:o.creado, visto_cliente:o.visto_cliente, prueba:o.prueba, dirty:false, items:(o.items || []).map(it => Object.assign({}, it, { p0: it.p })) };
}
async function saveEd(){
  const e = S.ed;
  /* se guarda con el precio de hoy; lo que ya no está en la web queda con el último precio que tuvo */
  const items = e.items.map(it => { const r = resolve(it); return r ? toItem(r.p, r.v, it.q) : { id:it.id, vk:it.vk, vl:it.vl, n:it.n, b:it.b, k:it.k, a:it.a, u:it.u, q:it.q, p:it.p }; });
  const o = await staff('guardar', { numero: e.numero || null, items, descuento: e.descuento || 0, cliente: e.cliente.trim(), telefono: e.telefono.trim(), entrega: e.entrega, nota: e.nota.trim(), prueba: PRUEBA });
  if (!o || o.error) throw new Error('guardar');
  const p0 = new Map(e.items.map(it => [it.id + '|' + it.vl, it.p0]));
  S.ed = fromOrder(o); S.ed.items.forEach(it => { const w = p0.get(it.id + '|' + it.vl); if (w) it.p0 = w; });
  return S.ed;
}
function waClient(e){
  const txt = `¡Hola${e.cliente ? ' ' + e.cliente.split(/[ ,]/)[0] : ''}! Te paso tu pedido de Casa Edel actualizado (*${e.numero}*):\n${linkOf(e)}\n\nAhí ves las fotos, los precios de hoy y el total. Si está bien tocá “Lo quiero”; si querés cambiar algo, avisanos.`;
  let t = e.telefono.replace(/\D/g, ''); if (t.length === 10) t = '549' + t; else if (t.length === 11 && t[0] === '0') t = '549' + t.slice(1); else if (t.length < 10) t = '';
  return `https://wa.me/${t}?text=${encodeURIComponent(txt)}`;
}
function codesText(e){
  const L = [`Pedido ${e.numero}${e.cliente ? ' · ' + e.cliente : ''}`, ''];
  e.items.forEach(it => L.push(`${it.a || it.k || 'sin código'}\t${qtyWord(it)}\t${it.n}${it.vl ? ' · ' + it.vl : ''}\t${money(priceNow(it))}`));
  L.push('', `Total: ${money(subtotal(e.items) * (1 - (e.descuento || 0) / 100))}${e.descuento ? ` (con ${e.descuento}% de descuento extra)` : ''}`);
  return L.join('\n');
}
const copy = (t, ok) => navigator.clipboard.writeText(t).then(() => CE.toast(ok), () => CE.toast('No se pudo copiar'));

async function onSubmit(ev){
  if (ev.target.id !== 'pwLogin') return; ev.preventDefault();
  const err = $('#pwErr'); err.textContent = '';
  try {
    const r = await rpc('pre_login', { p_nombre: $('#pwUser').value, p_pin: $('#pwPin').value });
    ses = { token: r.token, nombre: r.usuario.nombre }; ls.set('ce-edel', ses);
    S.view = 'list'; render(); pill(); refresh();
  } catch (e){ err.textContent = /intentos|incorrecto/i.test(e.message) ? e.message : 'No se pudo entrar. Probá de nuevo.'; }
}
function onInput(ev){
  const t = ev.target, e = S.ed;
  if (t.id === 'pwQ'){ S.q = t.value; renderResults(); return; }
  if (!e) return;
  if (t.dataset.f){ e[t.dataset.f] = t.value; touch(); markSave(); return; }
  if (t.id === 'pwDisc'){ e.descuento = Math.min(100, Math.max(0, parseFloat(String(t.value).replace(',', '.')) || 0)); touch(); $('#pwTot').innerHTML = totalsHTML(e.items, e.descuento); markSave(); }
}
function markSave(){ const b = document.querySelector('#pwStaff [data-act="save"]'); if (b) b.textContent = 'Guardar'; }
function onChange(ev){
  const t = ev.target, e = S.ed; if (!e) return;
  if (t.dataset.q !== undefined){ const it = e.items[t.dataset.q]; it.q = Math.min(99999, Math.max(1, parseInt(t.value) || 1)); touch(); render(); return; }
  if (t.dataset.var !== undefined){ const it = e.items[t.dataset.var], r = resolve(it); if (r) Object.assign(it, toItem(r.p, Number(t.value), it.q)); touch(); render(); }
}
async function onClick(ev){
  const t = ev.target.closest('button'); if (!t) return;
  const d = t.dataset, e = S.ed, dlg = $('#pwStaff');
  if (d.act === 'close'){ if (S.view === 'edit' && e.dirty && !confirmLeave()) return; dlg.close(); return; }
  if (d.act === 'logout'){ ses = null; ls.set('ce-edel', null); pill(); S.view = 'login'; render(); loadUsers(); return; }
  if (d.filter){ S.filter = d.filter; render(); return; }
  if (d.act === 'new'){
    const cart = CE.cart();
    S.ed = { numero:'', clave:'', estado:'nuevo', origen:'mostrador', cliente:'', telefono:'', entrega:'Retiro en el local', nota:'', descuento:0, dirty:false,
      items: cart.map(l => toItem(BY.get(l.id), l.v, l.q)) };
    if (cart.length) CE.toast(`Arranca con los ${cart.length} artículos de tu carrito`);
    S.repl = -1; S.q = ''; S.view = 'edit'; render(); dlg.querySelector('.pw-body').scrollTop = 0; return;
  }
  if (d.open){
    t.disabled = true;
    try { const o = await staff('abrir', { numero: d.open }); if (o && !o.error){ S.ed = fromOrder(o); S.repl = -1; S.q = ''; S.view = 'edit'; render(); dlg.querySelector('.pw-body').scrollTop = 0; } }
    catch { CE.toast('No se pudo abrir el pedido'); t.disabled = false; }
    return;
  }
  if (!e) return;
  if (d.act === 'back'){ if (e.dirty && !confirmLeave()) return; S.view = 'list'; S.ed = null; render(); refresh(); return; }
  if (d.inc !== undefined){ e.items[d.inc].q = Math.min(99999, e.items[d.inc].q + 1); touch(); render(); return; }
  if (d.dec !== undefined){ const it = e.items[d.dec]; if (it.q > 1){ it.q--; touch(); render(); } return; }
  if (d.rm !== undefined){ e.items.splice(d.rm, 1); S.repl = -1; touch(); render(); return; }
  if (d.repl !== undefined){ S.repl = Number(d.repl); render(); const q = $('#pwQ'); q.focus(); q.scrollIntoView({ block:'center' }); return; }
  if (d.act === 'norepl'){ S.repl = -1; render(); return; }
  if (d.ent){ e.entrega = d.ent; touch(); render(); return; }
  if (d.pick){
    const p = BY.get(d.pick); if (!p) return;
    const sel = dlg.querySelector(`select[data-rv="${CSS.escape(p.id)}"]`), v = sel ? Number(sel.value) : 0;
    if (S.repl > -1 && e.items[S.repl]){ const old = e.items[S.repl]; e.items[S.repl] = Object.assign(toItem(p, v, old.q), { p0: 0 }); CE.toast('Reemplazado'); S.repl = -1; }
    else { const it = toItem(p, v, 1), ex = e.items.find(x => x.id === it.id && x.vl === it.vl); if (ex) ex.q++; else e.items.push(it); CE.toast('Agregado: ' + p.n); }
    S.q = ''; touch(); render(); return;
  }
  if (d.act === 'save'){
    t.disabled = true;
    try { await saveEd(); CE.toast('Guardado'); } catch { CE.toast('No se pudo guardar. Probá de nuevo.'); }
    render(); return;
  }
  if (d.act === 'sendc'){
    const w = preOpen(); t.disabled = true;
    try {
      await saveEd();
      const o = await staff('estado', { numero: S.ed.numero, estado: 'enviado' }); S.ed.estado = o.estado;
      goTo(w, waClient(S.ed)); render();
    } catch { if (w) try { w.close(); } catch {} CE.toast('No se pudo guardar el pedido. Probá de nuevo.'); render(); }
    return;
  }
  if (d.estado && e.numero){
    try { const o = await staff('estado', { numero: e.numero, estado: d.estado }); e.estado = o.estado; CE.toast('Estado: ' + ESTADOS[o.estado]); render(); } catch { CE.toast('No se pudo cambiar el estado'); }
    return;
  }
  if (d.act === 'copylink'){ copy(linkOf(e), 'Link copiado'); return; }
  if (d.act === 'copycodes'){ copy(codesText(e), 'Lista copiada'); return; }
  if (d.act === 'delprueba'){
    if (!t.classList.contains('sure')){ t.classList.add('sure'); t.textContent = '¿Seguro? Tocá de nuevo'; return; }
    try { await staff('borrar_prueba', { numero: e.numero }); S.view = 'list'; S.ed = null; render(); refresh(); } catch { CE.toast('No se pudo borrar'); }
  }
}

/* ---------- arranque ---------- */
window.CEPW = { send, num, openStaff, openView };
document.addEventListener('click', e => { if (e.target.closest('#edelBtn')){ e.preventDefault(); openStaff(); } });
function start(){
  fromHash();
  if (ses){ pill(); staff('listar').then(o => { S.orders = o || []; pill(); }).catch(() => {}); }
}
if (CE.ready) start(); else document.addEventListener('ce-ready', start, { once:true });
})();
