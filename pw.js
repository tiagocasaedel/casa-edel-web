/* Pedidos web de Casa Edel: el carrito como presupuesto editable.
   - el cliente toca "Pedir por WhatsApp": el pedido se guarda con un número (W-0001…)
   - Modo Casa Edel (nombre + PIN): lista de pedidos, carrito editable y PDF para mandar a mano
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
      p_data: { items, cliente: who.name.trim(), telefono: (who.tel || '').trim(), direccion: who.mode === 'Envío a domicilio' ? (who.addr || '').trim() : '', entrega: who.mode, nota: who.note.trim(), prueba: PRUEBA } }, 4500);
    if (r && r.numero){ num = r.numero; saved = { n:r.numero, k:r.clave, t:Date.now() }; ls.set('ce-pw', saved); }
  } catch {}
  /* si la base no contesta, el pedido sale igual, sin número */
  sending = false;
  goTo(w, CE.waLink(CE.orderText(num)));
}
const num = () => saved ? saved.n : '';

function dialog(id){
  let d = document.getElementById(id);
  if (!d){ d = document.createElement('dialog'); d.id = id; document.body.appendChild(d); /* los toques de acá adentro no llegan a los botones de la web (comparten nombres de data-*) */
    d.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('[data-pwclose]')) d.close(); }); }
  return d;
}
function totalsHTML(items, desc){
  const s = subtotal(items), off = s * (desc || 0) / 100;
  return `<div class="pw-tot">${desc > 0 ? `<div><span>Subtotal</span><span class="num">${money(s)}</span></div><div class="off"><span>Descuento ${String(desc).replace('.', ',')}%</span><span class="num">− ${money(off)}</span></div>` : ''}
    <div class="big"><span>Total</span><b>${money(s - off)}</b></div></div>`;
}
/* ---------- 2. Modo Casa Edel ---------- */
let ses = ls.get('ce-edel', null);   // { token, nombre }
if (!ses || typeof ses.token !== 'string') ses = null;
const S = { view:'list', orders:[], stats:[], filter:'nuevo', ed:null, repl:-1, busy:false, menu:null, sel:new Set(), dep:{ puede:false, env:{} }, df:null };
/* Enviar al depósito (Armado de pedidos de la app de pedidos). En prueba: solo para la oficina (lo decide el servidor). */
const DEP_ON = true;
const DEP_EST = { PENDIENTE:'pendiente', ARMANDO:'armando', LISTO:'listo', ENTREGADO:'entregado' };
const depOf = n => (DEP_ON && S.dep.puede && n && S.dep.env[n]) || null;
async function depLoad(){
  if (!DEP_ON || !ses) return;
  try { const r = await rpc('wp_staff_deposito', { p_token: ses.token, p_accion: 'estado', p_args: {} }); S.dep = { puede: !!r.puede, env: r.enviados || {} }; } catch {}
}
function depHTML(e){
  if (!DEP_ON || !S.dep.puede) return '';
  const x = depOf(e.numero);
  return `<h3 class="pw-h">Depósito <span class="pw-tag test">Prueba</span></h3>
    ${x ? `<div class="pw-depok"><span>Enviado al depósito: <b class="num">${esc(x.id)}</b> · ${DEP_EST[x.estado] || ''}${x.por ? ' · lo mandó ' + esc(x.por) : ''}</span><button class="lk" type="button" data-act="dep" data-again="1">Enviar de nuevo</button></div>`
      : `<div class="pw-estado"><button class="btn btn-dep" type="button" data-act="dep"${e.items.length ? '' : ' disabled'}>Enviar al depósito</button></div>
         <p class="pw-fine">Cae en “Para armar” de la app de pedidos con los códigos y cantidades de este carrito.</p>`}`;
}
function depFormHTML(){
  const f = S.df; if (!f) return '';
  const seg = (k, ops) => `<div class="seg" role="radiogroup">${ops.map(([v, l]) => `<button type="button" role="radio" aria-checked="${f[k] === v}" data-dk="${k}" data-dv="${v}">${l}</button>`).join('')}</div>`;
  return `<div class="pw-depbg"><div class="pw-depbox" role="dialog" aria-label="Enviar al depósito"><h3>Enviar al depósito</h3>
    <p class="pw-fine" style="margin:0 0 12px">${S.ed.items.length} ${S.ed.items.length === 1 ? 'artículo' : 'artículos'}${S.ed.numero ? ' · pedido ' + esc(S.ed.numero) : ''}${f.again ? ' · <b>ya se había enviado</b>, se manda otra vez' : ''}</p>
    <label>Cliente<input type="text" data-df="cliente" maxlength="80" value="${esc(f.cliente)}" placeholder="Nombre del cliente"></label>
    <div class="lb">Sucursal</div>${seg('sucursal', [['CE', 'Casa Edel'], ['EX', 'Express']])}
    <div class="lb">Entrega</div>${seg('modo', [['retira', 'Retira ya'], ['envio', 'Envío']])}
    <div class="lb">Urgente</div>${seg('urgente', [['no', 'No'], ['si', 'Sí, urgente']])}
    <label>Notas<textarea data-df="notas" rows="2" maxlength="1000" placeholder="Algo que tenga que saber el depósito">${esc(f.notas)}</textarea></label>
    <p class="pw-err" id="pwDepErr"></p>
    <div class="two"><button class="btn btn-out" type="button" data-act="depno">Cancelar</button><button class="btn btn-dep" type="button" data-act="depok">Enviar al depósito</button></div></div></div>`;
}
const ESTADOS = { nuevo:'Nuevo', enviado:'Presupuesto enviado', confirmado:'Confirmado', perdido:'Perdido' };
async function staff(accion, args){
  try { return await rpc('wp_staff', { p_token: ses.token, p_accion: accion, p_args: args || {} }); }
  catch (e){ if (/SESION/.test(e.message)){ ses = null; ls.set('ce-edel', null); pill(); S.view = 'login'; render(); } throw e; }
}
function pill(){
  /* el Modo Casa Edel pasó a la página Mostrador (mostrador.html): acá ya no se muestra nada */
  { const old = $('#pwPill'); if (old) old.remove(); return; }
  let b = $('#pwPill');
  if (!ses){ if (b) b.remove(); return; }
  if (!b){ b = document.createElement('button'); b.id = 'pwPill'; b.type = 'button'; b.className = 'pw-pill'; document.body.appendChild(b); b.addEventListener('click', openStaff); }
  const n = S.orders.filter(o => o.estado === 'nuevo').length;
  b.innerHTML = 'Modo Casa Edel' + (n ? `<b>${n}</b>` : '');
}
async function openStaff(){
  location.href = 'mostrador.html'; return;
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
  try { const [o, st] = await Promise.all([staff('listar'), staff('stats'), depLoad()]); S.orders = o || []; S.stats = st || []; } catch { return; }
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
    ${S.sel.size ? `<div class="pw-selbar"><span><b>${S.sel.size}</b> ${S.sel.size === 1 ? 'pedido elegido' : 'pedidos elegidos'}: ${[...S.sel].sort().map(esc).join(', ')}${S.sel.size < 2 ? '. Elegí otro más para juntarlos.' : ''}</span>
      <span class="b"><button class="btn btn-ok" type="button" data-act="pdfsel"${S.sel.size < 2 ? ' disabled' : ''}>Descargar juntos en un PDF</button>${S.sel.size > 1 && S.orders.some(o => S.sel.has(o.numero) && waNum(o.telefono)) ? '<button class="btn btn-wa" type="button" data-act="pdfselwa">PDF y abrir su WhatsApp</button>' : ''}<button class="btn btn-quiet" type="button" data-act="selnone">Quitar selección</button></span></div>` : ''}
    ${rows.length ? `<ul class="pw-list">${rows.map(o => `<li class="pw-li"><label class="pw-ck" title="Elegir para juntar en un PDF"><input type="checkbox" data-sel="${esc(o.numero)}"${S.sel.has(o.numero) ? ' checked' : ''} aria-label="Elegir el pedido ${esc(o.numero)}"></label><button class="pw-row" type="button" data-open="${esc(o.numero)}">
      <span class="n">${esc(o.numero)}</span><span class="who">${esc(o.cliente || 'Sin nombre')} <small>· ${o.n} ${o.n === 1 ? 'artículo' : 'artículos'}</small></span><span class="t">${money(o.total)}</span>
      <span class="meta"><span class="pw-tag ${o.estado}">${ESTADOS[o.estado]}</span>${o.origen === 'mostrador' ? '<span class="pw-tag most">Mostrador</span>' : ''}${o.prueba ? '<span class="pw-tag test">Prueba</span>' : ''}${depOf(o.numero) ? `<span class="pw-tag dep">Depósito ${esc(depOf(o.numero).id)} · ${DEP_EST[depOf(o.numero).estado] || ''}</span>` : ''}
        <span>${ago(o.creado)}</span>${o.entrega ? `<span>${esc(o.entrega)}</span>` : ''}${o.telefono ? `<span>${esc(o.telefono)}</span>` : ''}${o.usuario ? `<span>${esc(o.usuario)}</span>` : ''}</span>
      </button><button class="pw-more" type="button" data-menu="${esc(o.numero)}" aria-label="Opciones del pedido ${esc(o.numero)}" aria-expanded="${S.menu === o.numero}">⋯</button>
      ${S.menu === o.numero ? `<div class="pw-opts"><button class="btn btn-quiet" type="button" data-open="${esc(o.numero)}">Abrir</button>${
        Object.keys(ESTADOS).filter(k => k !== o.estado).map(k => `<button class="btn btn-quiet" type="button" data-lest="${k}" data-num="${esc(o.numero)}">Pasar a ${ESTADOS[k].toLowerCase()}</button>`).join('')
        }<button class="btn btn-quiet pw-del" type="button" data-act="del" data-num="${esc(o.numero)}">Eliminar pedido</button></div>` : ''}</li>`).join('')}</ul>` : `<div class="pw-msg"><h3>No hay pedidos acá</h3><p>Cuando un cliente toque “Pedir por WhatsApp” en la web, aparece en Nuevos.</p></div>`}`);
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
  return shell(e.numero ? `Pedido <span class="num">${esc(e.numero)}</span>` : 'Carrito nuevo', e.numero ? `<span class="pw-tag ${e.estado}">${ESTADOS[e.estado]}</span> ${e.origen === 'mostrador' ? 'Mostrador' : 'Pedido web'} · ${ago(e.creado)}` : 'Para un cliente del mostrador', `
    <button class="pw-back" type="button" data-act="back">← Volver a la lista</button>
    <div class="pw-grid"><label>Cliente<input type="text" data-f="cliente" maxlength="80" value="${esc(e.cliente)}" placeholder="Nombre"></label>
      <label>Celular<input type="tel" data-f="telefono" maxlength="30" value="${esc(e.telefono)}"></label>
      <div class="wide"><div class="seg" role="radiogroup" aria-label="Entrega">${['Retiro en el local', 'Envío a domicilio'].map(m => `<button type="button" role="radio" aria-checked="${e.entrega === m}" data-ent="${m}">${m}</button>`).join('')}</div></div>
      ${e.entrega === 'Envío a domicilio' ? `<label class="wide">Dirección de entrega<input type="text" data-f="direccion" maxlength="160" value="${esc(e.direccion)}"></label>` : ''}
      <label class="wide">Nota<textarea data-f="nota" rows="2" maxlength="500">${esc(e.nota)}</textarea></label></div>
    <h3 class="pw-h">Artículos (${e.items.length})</h3>
    ${e.items.length ? `<ul class="lines">${lines}</ul>` : '<p class="pw-fine">Todavía no hay artículos: buscá abajo para agregar.</p>'}
    <h3 class="pw-h">${S.repl > -1 ? 'Reemplazar' : 'Agregar producto'}</h3>
    ${S.repl > -1 && e.items[S.repl] ? `<div class="pw-repl"><span>Elegí el reemplazo de <b>${esc(e.items[S.repl].n)}</b> (se mantiene la cantidad)</span><button class="lk" type="button" data-act="norepl">Cancelar</button></div>` : ''}
    <div class="pw-add"><input type="search" id="pwQ" placeholder="Buscar por nombre, marca o código" autocomplete="off" value="${esc(S.q || '')}"><ul class="pw-res" id="pwRes"></ul></div>
    <div class="pw-disc"><label for="pwDisc">Descuento extra (%)</label><input id="pwDisc" type="number" min="0" max="100" step="0.5" inputmode="decimal" value="${e.descuento || ''}" placeholder="0"></div>
    <div id="pwTot">${totalsHTML(e.items, e.descuento)}</div>
    <p class="pw-fine">Precios de hoy de la web. Nada se carga en Alquimia: eso se hace a mano cuando el cliente confirma.</p>
    ${depHTML(e)}
    ${e.numero ? `<h3 class="pw-h">Estado</h3><div class="pw-estado">${Object.keys(ESTADOS).map(k => `<button class="btn ${e.estado === k ? 'btn-go' : 'btn-quiet'}" type="button" data-estado="${k}">${ESTADOS[k]}</button>`).join('')}</div>
      <div class="pw-estado"><button class="btn btn-quiet" type="button" data-act="copycodes">Copiar lista con códigos (para Alquimia)</button><button class="btn btn-quiet pw-del" type="button" data-act="del" data-num="${esc(e.numero)}">Eliminar pedido</button></div>` : ''}`,
    `${e.numero && waNum(e.telefono) ? `<button class="btn btn-wa" type="button" data-act="pdfwa"${e.items.length ? '' : ' disabled'}>Descargar PDF y abrir su WhatsApp</button>` : ''}<div class="two"><button class="btn btn-out" type="button" data-act="save"${e.items.length ? '' : ' disabled'}>${e.dirty || !e.numero ? 'Guardar' : 'Guardado ✓'}</button>
      <button class="btn btn-ok" type="button" data-act="pdf"${e.items.length ? '' : ' disabled'}>Descargar PDF</button></div>`).replace(/<\/div>$/, depFormHTML() + '</div>');
}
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
  return { numero:o.numero, clave:o.clave, estado:o.estado, origen:o.origen, cliente:o.cliente || '', telefono:o.telefono || '', direccion:o.direccion || '', entrega:o.entrega || 'Retiro en el local', nota:o.nota || '',
    descuento:Number(o.descuento) || 0, creado:o.creado, visto_cliente:o.visto_cliente, prueba:o.prueba, dirty:false, items:(o.items || []).map(it => Object.assign({}, it, { p0: it.p })) };
}
async function saveEd(){
  const e = S.ed;
  /* se guarda con el precio de hoy; lo que ya no está en la web queda con el último precio que tuvo */
  const items = e.items.map(it => { const r = resolve(it); return r ? toItem(r.p, r.v, it.q) : { id:it.id, vk:it.vk, vl:it.vl, n:it.n, b:it.b, k:it.k, a:it.a, u:it.u, q:it.q, p:it.p }; });
  const o = await staff('guardar', { numero: e.numero || null, items, descuento: e.descuento || 0, cliente: e.cliente.trim(), telefono: e.telefono.trim(), direccion: e.direccion.trim(), entrega: e.entrega, nota: e.nota.trim(), prueba: PRUEBA });
  if (!o || o.error) throw new Error('guardar');
  const p0 = new Map(e.items.map(it => [it.id + '|' + it.vl, it.p0]));
  S.ed = fromOrder(o); S.ed.items.forEach(it => { const w = p0.get(it.id + '|' + it.vl); if (w) it.p0 = w; });
  return S.ed;
}
function codesText(e){
  const L = [`Pedido ${e.numero}${e.cliente ? ' · ' + e.cliente : ''}`, ''];
  e.items.forEach(it => L.push(`${it.a || it.k || 'sin código'}\t${qtyWord(it)}\t${it.n}${it.vl ? ' · ' + it.vl : ''}\t${money(priceNow(it))}`));
  L.push('', `Total: ${money(subtotal(e.items) * (1 - (e.descuento || 0) / 100))}${e.descuento ? ` (con ${e.descuento}% de descuento extra)` : ''}`);
  return L.join('\n');
}
const copy = (t, ok) => navigator.clipboard.writeText(t).then(() => CE.toast(ok), () => CE.toast('No se pudo copiar'));

/* ---------- PDF (mismo formato que los presupuestos de Casa Edel) ---------- */
let h2p = null;
const loadH2P = () => h2p || (h2p = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/html2pdf.bundle.min.js'; s.onload = ok; s.onerror = () => { h2p = null; no(new Error('pdf')); }; document.head.appendChild(s); }));
const plata = (n, dec) => '$ ' + Number(n).toLocaleString('es-AR', { minimumFractionDigits: dec ? 2 : 0, maximumFractionDigits: dec ? 2 : 0 });
function pdfHTML(e){
  const parts = e.parts || [e], multi = parts.length > 1, hoy = new Date();
  const sub = parts.reduce((s, x) => s + subtotal(x.items), 0), dto = parts.reduce((s, x) => s + subtotal(x.items) * (x.descuento || 0) / 100, 0);
  const fmt = d => d.toLocaleDateString('es-AR', { day:'2-digit', month:'2-digit', year:'numeric' });
  const rowsOf = items => items.map(it => { const u = priceNow(it);
    return `<tr><td class="c1 num">${esc(it.a || '')}</td><td class="ref num">${esc(it.k || '')}</td><td><div class="nm">${esc(it.n)}${it.vl ? ` <span class="sub">(${esc(it.vl)})</span>` : ''}</div></td><td style="white-space:nowrap">${esc(it.b)}</td><td class="r num">${it.q} ${it.u === 'm' ? 'm' : 'u.'}</td><td class="r num">${plata(u, 1)}</td><td class="r num imp">${plata(u * it.q)}</td></tr>`; }).join('');
  const rows = multi ? parts.map(x => `<tr class="sec"><td colspan="6"><b>Pedido ${esc(x.numero)}</b>${x.cliente ? ' · ' + esc(x.cliente) : ''} · ${x.items.length} ${x.items.length === 1 ? 'artículo' : 'artículos'}</td><td class="r num"><b>${plata(subtotal(x.items))}</b></td></tr>${rowsOf(x.items)}`).join('') : rowsOf(e.items);
  return `<div class="pp"><header><div><img src="img/logo-casaedel.png"><div class="emp"><b>Casa central:</b> Marcial Candioti 2906, Santa Fe. Lun a vie 7:30 a 16:30<br><b>Casa Edel Express:</b> Av. Aristóbulo del Valle 5837, Santa Fe. Lun a vie 8 a 17, sáb 9:30 a 12:30<br><b>WhatsApp:</b> +54 9 342 648-0327</div></div>
    <div class="doc"><h1>PRESUPUESTO</h1><dl><dt>N°</dt><dd>${esc(e.numero)}</dd><dt>Fecha</dt><dd>${fmt(hoy)}</dd><dt>Válido hasta</dt><dd>${fmt(new Date(Date.now() + 3 * 864e5))}</dd></dl></div></header>
    <div class="client"><div><small>Cliente</small><span>${esc(e.cliente || '-')}</span></div>${e.telefono ? `<div><small>Celular</small><span>${esc(e.telefono)}</span></div>` : ''}<div><small>Entrega</small><span>${esc(e.entrega === 'Envío a domicilio' ? 'Envío' + (e.direccion ? ': ' + e.direccion : '') : e.entrega || '-')}</span></div><div><small>Artículos</small><span>${e.items.length}</span></div></div>
    <table><thead><tr><th style="width:13mm">Código</th><th style="width:26mm">Ref.</th><th>Artículo</th><th style="width:20mm">Marca</th><th class="r" style="width:15mm">Cant.</th><th class="r" style="width:22mm">P. unitario</th><th class="r" style="width:20mm">Importe</th></tr></thead><tbody>${rows}</tbody></table>
    ${e.nota ? `<div class="miss"><b>Observaciones.</b> ${esc(e.nota)}</div>` : ''}
    <div class="tt"><div class="notes"><h4>Condiciones</h4><ol><li>Precios finales con IVA incluido, válidos por 3 días.</li><li>Sujeto a confirmación de stock al momento de la compra.</li><li>Retiro en cualquiera de nuestros locales o entrega a coordinar.</li></ol></div>
    <div class="sm">${multi ? parts.map(x => `<div class="l"><span>Pedido ${esc(x.numero)}</span><span class="num">${plata(subtotal(x.items))}</span></div>`).join('') : `<div class="l"><span>Subtotal</span><span class="num">${plata(sub)}</span></div>`}${dto ? `<div class="l"><span>Descuento especial${multi ? '' : ' ' + String(e.descuento).replace('.', ',') + '%'}</span><span class="num">- ${plata(dto)}</span></div>` : ''}
    <div class="bg"><span>TOTAL</span><b class="num">${plata(sub - dto)}</b></div></div></div></div>`;
}
async function makePdf(e){
  await loadH2P();
  let box = $('#pwPdf'); if (!box){ box = document.createElement('div'); box.id = 'pwPdf'; document.body.appendChild(box); }
  box.innerHTML = pdfHTML(e);
  await document.fonts.ready;
  await Promise.all([...box.querySelectorAll('img')].map(im => im.complete ? 0 : new Promise(r => { im.onload = im.onerror = r; })));
  const name = `Presupuesto-${e.fileNum || e.numero}-${(e.cliente || 'cliente').normalize('NFD').replace(/[^\w ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 40) || 'cliente'}.pdf`;
  try {
    const blob = await window.html2pdf().set({ margin: 0, filename: name, image: { type:'jpeg', quality:.95 }, html2canvas: { scale:2, useCORS:true, backgroundColor:'#fff', scrollX:0, scrollY:0 },
      jsPDF: { unit:'mm', format:'a4', orientation:'portrait' }, pagebreak: { mode:['css'], avoid:'tr' } }).from(box.firstChild).outputPdf('blob');
    return new File([blob], name, { type:'application/pdf' });
  } finally { box.innerHTML = ''; }
}

/* celular del cliente → número para wa.me (Argentina: 54 9 + característica + número, sin 0 ni 15) */
function waNum(tel){
  let d = String(tel || '').replace(/\D/g, ''); if (d.length < 8) return '';
  if (d.startsWith('549') && d.length >= 12) return d;
  if (d.startsWith('54') && d.length >= 12) d = d.slice(2);
  d = d.replace(/^0+/, '');
  if (d.length === 12) for (const n of [2, 3, 4]) if (d.substr(n, 2) === '15'){ d = d.slice(0, n) + d.slice(n + 2); break; }
  return d.length === 10 ? '549' + d : '';
}
const totalOf = e => (e.parts || [e]).reduce((t, x) => t + subtotal(x.items) * (1 - (x.descuento || 0) / 100), 0);
function waUrl(e){
  const nom = (e.cliente || '').split(' / ')[0].trim().split(/\s+/)[0];
  const txt = `Hola${nom ? ' ' + nom : ''}, te paso el presupuesto ${e.numero} de Casa Edel por ${money(totalOf(e))}. Cualquier duda avisame.`;
  return 'https://wa.me/' + waNum(e.telefono) + '?text=' + encodeURIComponent(txt);
}
async function deliver(file, soloBajar){
  let shared = false;
  if (!soloBajar && matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files:[file] })){ try { await navigator.share({ files:[file] }); shared = true; } catch (x){ if (x && x.name === 'AbortError') shared = true; } }
  if (!shared){ const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 20000); }
}
/* varios pedidos del mismo cliente en un solo presupuesto: cada uno con su subtotal y el total de todos */
async function pdfSel(soloBajar){
  const nums = [...S.sel].sort(), parts = [];
  for (const n of nums){ const o = await staff('abrir', { numero: n }); if (!o || o.error) throw new Error('no'); parts.push(fromOrder(o)); }
  const uniq = k => [...new Set(parts.map(x => (x[k] || '').trim()).filter(Boolean))];
  const first = k => (parts.find(x => x[k]) || {})[k] || '';
  const e = { numero: nums.join(' + '), fileNum: nums.join('-'), cliente: uniq('cliente').join(' / '), telefono: first('telefono'), entrega: first('entrega'), direccion: first('direccion'),
    nota: parts.filter(x => x.nota).map(x => x.numero + ': ' + x.nota).join(' · '), descuento: 0, items: parts.flatMap(x => x.items), parts };
  await deliver(await makePdf(e), soloBajar);
  for (const x of parts) if (x.estado === 'nuevo'){ try { await staff('estado', { numero: x.numero, estado: 'enviado' }); } catch {} }
  return e;
}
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
  if (t.dataset.df && S.df){ S.df[t.dataset.df] = t.value; return; }
  if (t.dataset.f){ e[t.dataset.f] = t.value; touch(); markSave(); return; }
  if (t.id === 'pwDisc'){ e.descuento = Math.min(100, Math.max(0, parseFloat(String(t.value).replace(',', '.')) || 0)); touch(); $('#pwTot').innerHTML = totalsHTML(e.items, e.descuento); markSave(); }
}
function markSave(){ const b = document.querySelector('#pwStaff [data-act="save"]'); if (b) b.textContent = 'Guardar'; }
function onChange(ev){
  const t = ev.target, e = S.ed;
  if (t.dataset.sel){ t.checked ? S.sel.add(t.dataset.sel) : S.sel.delete(t.dataset.sel); render(); return; }
  if (!e) return;
  if (t.dataset.q !== undefined){ const it = e.items[t.dataset.q]; it.q = Math.min(99999, Math.max(1, parseInt(t.value) || 1)); touch(); render(); return; }
  if (t.dataset.var !== undefined){ const it = e.items[t.dataset.var], r = resolve(it); if (r) Object.assign(it, toItem(r.p, Number(t.value), it.q)); touch(); render(); }
}
async function onClick(ev){
  const t = ev.target.closest('button'); if (!t) return;
  const d = t.dataset, e = S.ed, dlg = $('#pwStaff');
  if (d.act === 'close'){ if (S.view === 'edit' && e.dirty && !confirmLeave()) return; dlg.close(); return; }
  if (d.act === 'logout'){ ses = null; ls.set('ce-edel', null); pill(); S.view = 'login'; render(); loadUsers(); return; }
  if (d.filter){ S.filter = d.filter; S.menu = null; render(); return; }
  if (d.menu){ S.menu = S.menu === d.menu ? null : d.menu; render(); return; }
  if (d.act === 'selnone'){ S.sel.clear(); render(); return; }
  if (d.act === 'pdfsel' || d.act === 'pdfselwa'){
    if (S.sel.size < 2) return;
    const wa = d.act === 'pdfselwa', w = wa ? preOpen() : null;
    t.disabled = true; t.textContent = 'Armando el PDF…';
    try {
      const x = await pdfSel(wa); CE.toast('PDF listo con ' + S.sel.size + ' pedidos' + (wa ? '. Adjuntalo en el chat.' : '')); S.sel.clear();
      if (wa){ if (waNum(x.telefono)) goTo(w, waUrl(x)); else if (w) w.close(); }
      await refresh();
    } catch { if (w) try { w.close(); } catch {} CE.toast('No se pudo armar el PDF. Probá de nuevo.'); }
    render(); return;
  }
  if (d.lest && d.num){
    t.disabled = true;
    try { const o = await staff('estado', { numero: d.num, estado: d.lest }); CE.toast(d.num + ': ' + ESTADOS[o.estado].toLowerCase()); S.menu = null; await refresh(); }
    catch { CE.toast('No se pudo cambiar el estado'); t.disabled = false; }
    return;
  }
  if (d.act === 'del' && d.num){
    /* dos toques: el primero avisa, el segundo elimina (queda una copia guardada en la base por si hace falta recuperarlo) */
    if (!t.classList.contains('sure')){ t.classList.add('sure'); t.textContent = '¿Eliminar ' + d.num + '? Tocá de nuevo'; setTimeout(() => { if (t.isConnected){ t.classList.remove('sure'); t.textContent = 'Eliminar pedido'; } }, 5000); return; }
    t.disabled = true;
    try {
      const r = await rpc('wp_staff_borrar', { p_token: ses.token, p_numero: d.num });
      if (!r || r.error) throw new Error('no');
      CE.toast('Pedido ' + d.num + ' eliminado'); S.menu = null; S.view = 'list'; S.ed = null; S.orders = S.orders.filter(o => o.numero !== d.num); S.sel.delete(d.num); render(); refresh();
    } catch (x){ if (/SESION/.test(x.message)){ ses = null; ls.set('ce-edel', null); pill(); S.view = 'login'; render(); } else { CE.toast('No se pudo eliminar. Probá de nuevo.'); t.disabled = false; } }
    return;
  }
  if (d.act === 'new'){
    const cart = CE.cart();
    S.ed = { numero:'', clave:'', estado:'nuevo', origen:'mostrador', cliente:'', telefono:'', direccion:'', entrega:'Retiro en el local', nota:'', descuento:0, dirty:false,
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
  if (d.act === 'back'){ if (e.dirty && !confirmLeave()) return; S.view = 'list'; S.ed = null; S.df = null; render(); refresh(); return; }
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
  if (d.act === 'pdf' || d.act === 'pdfwa'){
    /* pdfwa: baja el PDF y abre el chat del cliente para adjuntarlo (la pestaña se pide en el toque, si no el navegador la bloquea) */
    const wa = d.act === 'pdfwa', w = wa ? preOpen() : null;
    t.disabled = true; t.textContent = 'Armando el PDF…';
    try {
      await saveEd();
      const file = await makePdf(S.ed);
      /* en el celular se comparte directo (WhatsApp); en la compu se descarga */
      await deliver(file, wa);
      if (wa){ if (waNum(S.ed.telefono)) goTo(w, waUrl(S.ed)); else if (w) w.close(); }
      if (S.ed.estado === 'nuevo'){ try { const o = await staff('estado', { numero: S.ed.numero, estado: 'enviado' }); S.ed.estado = o.estado; } catch {} }
      CE.toast(wa ? 'PDF descargado. Adjuntalo en el chat.' : 'PDF listo');
    } catch { if (w) try { w.close(); } catch {} CE.toast('No se pudo armar el PDF. Probá de nuevo.'); }
    render(); return;
  }
  if (d.estado && e.numero){
    try { const o = await staff('estado', { numero: e.numero, estado: d.estado }); e.estado = o.estado; CE.toast('Estado: ' + ESTADOS[o.estado]); render(); } catch { CE.toast('No se pudo cambiar el estado'); }
    return;
  }
  if (d.act === 'dep'){
    S.df = { cliente: e.cliente || '', sucursal: ls.get('ce-dep-suc', 'CE') === 'EX' ? 'EX' : 'CE', modo: /env/i.test(e.entrega) ? 'envio' : 'retira', urgente: 'no', notas: e.nota || '', again: !!d.again };
    render(); const i = dlg.querySelector('[data-df="cliente"]'); if (i && !i.value) i.focus(); return;
  }
  if (d.act === 'depno'){ S.df = null; render(); return; }
  if (d.dk && S.df){ S.df[d.dk] = d.dv; render(); return; }
  if (d.act === 'depok' && S.df){
    const f = S.df, err = $('#pwDepErr');
    if (!f.cliente.trim()){ err.textContent = 'Poné el nombre del cliente.'; dlg.querySelector('[data-df="cliente"]').focus(); return; }
    t.disabled = true; t.textContent = 'Enviando…';
    try {
      /* se manda lo guardado: primero se guarda el carrito (así sale con número W- y con lo que está en pantalla) */
      if (!S.ed.numero || S.ed.dirty){ if (!S.ed.cliente.trim()) S.ed.cliente = f.cliente.trim(); await saveEd(); }
      const r = await rpc('wp_staff_deposito', { p_token: ses.token, p_accion: 'enviar', p_args: { numero: S.ed.numero, cliente: f.cliente.trim(), sucursal: f.sucursal, modo: f.modo, urgente: f.urgente === 'si', notas: f.notas.trim(), de_nuevo: f.again } });
      const id = r.id || r.ya; if (!id) throw new Error('no');
      ls.set('ce-dep-suc', f.sucursal);
      S.dep.env[S.ed.numero] = { id, estado: 'PENDIENTE', por: ses.nombre }; S.df = null;
      CE.toast(r.ya ? 'Ya estaba enviado al depósito: ' + id : 'Enviado al depósito: ' + id);
      render(); depLoad().then(() => { if (S.view === 'edit' && !S.df) render(); });
    } catch (x){
      if (/SESION/.test(x.message)){ ses = null; ls.set('ce-edel', null); pill(); S.df = null; S.view = 'login'; render(); return; }
      render(); const e2 = $('#pwDepErr'); if (e2) e2.textContent = /prueba|productos|cantidad|encontr/i.test(x.message) ? x.message : 'No se pudo enviar. Probá de nuevo.';
    }
    return;
  }
  if (d.act === 'copycodes'){ copy(codesText(e), 'Lista copiada'); return; }
}

/* ---------- arranque ---------- */
window.CEPW = { send, num, openStaff };
document.addEventListener('click', e => { if (e.target.closest('#edelBtn')){ e.preventDefault(); openStaff(); } });
function start(){
  /* la lista de pedidos se atiende en mostrador.html */
}
if (CE.ready) start(); else document.addEventListener('ce-ready', start, { once:true });
})();

/* los accesos del personal (Administración, Modo Casa Edel) no se muestran al público:
   aparecen solo en los dispositivos donde alguna vez se entró con  casaedel.com.ar/?edel  (queda recordado) */
(function(){
  const el = document.getElementById('staffLinks'); if (!el) return;
  let ok = false;
  try { if (/^\?(edel|equipo)$/i.test(location.search)){ localStorage.setItem('ce-staff', '1'); history.replaceState(null, '', location.pathname); location.replace('mostrador.html'); }
        ok = localStorage.getItem('ce-staff') === '1' || !!localStorage.getItem('ce-edel'); } catch (e) {}
  if (ok) el.hidden = false;
})();
