/* Mostrador de Casa Edel — página interna para armar el pedido del cliente con el catálogo de la web.
   - El vendedor elige la condición de venta (letra): el precio es lista 2 menos el descuento de la letra.
   - Los pedidos que llegan de la web (W-0001…) se atienden acá.
   - Un pedido guardado se abre en una hoja donde se edita todo; se confirma con el pago (pagado / a pagar / cuenta corriente) y se baja la hoja para el depósito.
   - Los presupuestos que arma Claude en el chat entran con chat_presupuesto (usuario "Claude").
   - Al terminar: Enviar al depósito, PDF por WhatsApp, Copiar para Alquimia, Guardar.
   Archivo aparte de la web pública (no usa el script de index.html ni pw.js). Base: mos_api + wp_staff*. Nada toca Alquimia. */
(() => {
'use strict';
const CFG = window.CE_CONFIG || {};
/* En true, lo que se guarda queda marcado "Prueba" (no cuenta en las estadísticas). En uso real desde el 18/12/2026. */
const PREVIA = false;
const WEB_DTO = Number(CFG.descuento) || 30;          // la web muestra lista 2 − 30 % (28/12/2026; antes 35). Tiene que coincidir con ajustes.web_descuento
const PHOTO_BASE = 'https://raw.githubusercontent.com/TiagoJobson25/fotos-casa-edel/main/';
const RUBROS = ['Cables','Llaves de Luz y Tomas','Iluminación','Protecciones y Maniobra','Caños y Canalización','Cajas y Gabinetes','Bornes y Terminales','Fichas y Prolongadores','Herramientas y Ferretería','Energía y Puesta a Tierra','Tecnología y Seguridad','Climatización y Hogar'];
const ESTADOS = { nuevo:'Nuevo', enviado:'Presupuesto enviado', confirmado:'Confirmado', perdido:'Perdido' };
const DEP_EST = { PENDIENTE:'pendiente', ARMANDO:'armando', LISTO:'listo', ENTREGADO:'entregado' };
const PAGOS = { pagado:'Pagado', a_pagar:'A pagar', cuenta:'Cuenta corriente' }, MEDIOS = ['Efectivo', 'Transferencia', 'Mercado Pago', 'Tarjeta'];
const VALIDEZ = [[0, 'Solo hoy'], [2, '2 días'], [3, '3 días'], [7, '7 días'], [15, '15 días'], [30, '30 días']];
const PAGE = 48;
/* un pedido nuevo arranca en contado 30 % (decidido por Tiago, 18/12/2026). Los de la web también abren en P (la web muestra lista − 30 % desde el 28/12/2026); los anteriores quedaron guardados en Q (35 %), el precio que vio el cliente. */
const LETRA_INI = 'P';

const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => '$ ' + Math.round(n).toLocaleString('es-AR');
const r2 = n => Math.round(n * 100) / 100;
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/,/g, '.');
const ls = { get(k, d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } }, set(k, v){ try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const IC = {
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  box:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>',
  wa:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 14l2.2 2.2L15 12.5"/></svg>',
  pad:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 6h26v36l-4.3-3-4.4 3-4.3-3-4.3 3-4.4-3L11 42z"/><path d="M17 15h14M17 22h14M17 29h8"/></svg>'
};

function rpc(fn, body, ms = 12000){
  return fetch(CFG.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/' + fn, { method:'POST', headers:{ apikey: CFG.supabaseKey, Authorization:'Bearer ' + CFG.supabaseKey, 'Content-Type':'application/json' }, body: JSON.stringify(body || {}), signal: AbortSignal.timeout(ms) })
    .then(async r => { const j = await r.json().catch(() => null); if (!r.ok) throw new Error((j && j.message) || 'error'); return j; });
}
let tt; function toast(m){ const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2400); }

/* ---------- sesión (la misma del Modo Casa Edel: usuario único, tabla pre_sesiones) ---------- */
let ses = ls.get('ce-edel', null); if (!ses || typeof ses.token !== 'string') ses = null;
function out(){ ses = null; ls.set('ce-edel', null); $('#app').hidden = true; showLogin(); }
async function api(fn, accion, args){
  try { return await rpc(fn, { p_token: ses.token, p_accion: accion, p_args: args || {} }); }
  catch (e){ if (/SESION/.test(e.message)) out(); throw e; }
}
const mos = (a, x) => api('mos_api', a, x), staff = (a, x) => api('wp_staff', a, x), dep = (a, x) => api('wp_staff_deposito', a, x);

async function showLogin(){
  $('#in').hidden = false; $('#inErr').textContent = '';
  try { const us = await rpc('wp_usuarios'); $('#inUser').innerHTML = us.map(u => `<option>${esc(u)}</option>`).join(''); const last = ls.get('ce-mos-user', ''); if (us.includes(last)) $('#inUser').value = last; }
  catch { $('#inErr').textContent = 'No se pudo conectar. Revisá internet y recargá la página.'; }
  $('#inPin').focus();
}
$('#inForm').addEventListener('submit', async ev => {
  ev.preventDefault(); const b = ev.target.querySelector('button'); b.disabled = true; $('#inErr').textContent = '';
  try {
    const r = await rpc('pre_login', { p_nombre: $('#inUser').value, p_pin: $('#inPin').value });
    ses = { token: r.token, nombre: r.usuario.nombre }; ls.set('ce-edel', ses); ls.set('ce-mos-user', ses.nombre); $('#inPin').value = '';
    await enter();
  } catch (e){ $('#inErr').textContent = /intentos|incorrecto/i.test(e.message) ? e.message : 'No se pudo entrar. Probá de nuevo.'; }
  b.disabled = false;
});

/* ---------- estado ---------- */
const S = { add:[], addOn:-1, q:'', rubro:'', sub:'', brand:'', lastSub:null, shown:0, list:[], conds:[], user:null, orders:[], dep:{ puede:false, env:{} }, panel:null, tab:'web', filt:'nuevo', cli:[], cliOn:-1, zonas:[] };
let P = [], BY = new Map(), ATLAS = {}, E = null;
const blank = () => ({ numero:'', estado:'nuevo', origen:'mostrador', cliente:'', cod_cliente:null, cli_letra:'', telefono:'', direccion:'', entrega:'Retiro en el local', envio:0, envio_zona:'', nota:'', descuento:0, letra:LETRA_INI, pago:'', pago_medio:'', validez_dias:0, items:[], dirty:false });
const cond = l => S.conds.find(c => c.letra === l) || { letra:l, tipo:'CTD', pct:WEB_DTO, dias:0 };
const factor = () => (1 - cond(E.letra).pct / 100) / (1 - WEB_DTO / 100);
const condTxt = c => `${c.tipo === 'VFF' ? 'Cuenta corriente' : 'Contado'} · ${Number(c.pct) ? 'lista − ' + Number(c.pct) + ' %' : 'precio de lista'}`;

/* ---------- catálogo ---------- */
const SAFE_SRC = /^(https:\/\/[a-z0-9.-]+\/[A-Za-z0-9_\-.\/%~+]*|[A-Za-z0-9_\-.\/%~+]+)$/;
function phStyle(p, hd){
  const a = p && ATLAS[p.i];
  if (a && hd) return `background-image:url(img/hd/${a[0]}-${a[1]}.webp);background-size:contain;background-position:center`;
  if (a){ const col = a[1] % 6, row = Math.floor(a[1] / 6); return `background-image:url(img/s${a[0]}.webp);background-size:600% 600%;background-position:${col * 20}% ${row * 20}%`; }
  if (p && p.i && SAFE_SRC.test(p.i)) return `background-image:url('${/^(https:\/\/|fotos\/)/.test(p.i) ? p.i : PHOTO_BASE + p.i}');background-size:contain;background-position:center`;
  return '';
}
const phV = (p, vi, hd) => { const v = p && p.v && p.v[vi]; return v && v.i ? phStyle({ i:v.i }, hd) || phStyle(p, hd) : phStyle(p, hd); };
const POLOS = { unipolar:1, bipolar:2, tripolar:3, tetrapolar:4 }, POLE_WORD = ['', 'unipolar', 'bipolar', 'tripolar', 'tetrapolar'];
function poleAlias(p){
  if (/\bcable|cobre desnudo|barra|bornera|peine\b/i.test(p.n)) return '';
  let n = 0; const m = p.n.match(/\b(unipolar|bipolar|tripolar|tetrapolar)\b/i);
  if (m) n = POLOS[m[1].toLowerCase()];
  else if (/\b1\s*P\.?\s*\+\s*N/i.test(p.n)) n = 2;
  else { const brk = /interruptor|termomag|disyuntor|diferencial|contactor|seccionador|guardamotor/i.test(p.n); const x = p.n.match(/\b([1-4])\s*x\s*\d+\s*A\b/i) || (brk && p.n.match(/\b([1-4])\s*x\s*\d/i)) || p.n.match(/\b([1-4])\s*P\b/i); if (x) n = +x[1]; }
  if (!n) return '';
  const amps = new Set();
  [p.n, ...(p.v || []).map(v => v.l)].forEach(t => { for (const a of t.matchAll(/(?:x\s*)?(\d+)\s*A(?:mp)?\b\.?/gi)) amps.add(a[1]); });
  const out = [n + 'x', POLE_WORD[n], n + 'p', n >= 3 ? 'trifasico' : 'monofasico'];
  amps.forEach(a => out.push(`${n}x${a}`, `${n}x${a}a`));
  return out.join(' ');
}
const SYN = { trifasica:['trifasico'], monofasica:['monofasico'], termica:['termomagn'], termicas:['termomagn'], disyuntor:['diferencial'], diferencial:['disyuntor'], foco:['lampara'], focos:['lampara'], lamparita:['lampara'], lamparitas:['lampara'],
  dicroica:['dicro'], dicroicas:['dicro'], zapatilla:['prolongador'], enchufe:['ficha','toma'], tomacorriente:['toma'], llave:['interruptor','llave'], reflector:['proyector'], reflectores:['proyector'], spot:['spot','aplique'], plafon:['plafon','panel'] };
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function qToks(q){ return norm(q).split(/\s+/).filter(Boolean).map(t => { const alts = [t, ...(SYN[t] || [])]; if (t.length >= 5 && /[aos]$/.test(t) && !/\d/.test(t)) alts.push(t.slice(0, -1)); if (t.length >= 6 && /es$/.test(t)) alts.push(t.slice(0, -2)); if (t.length >= 8 && !/\d/.test(t)) alts.st = t.slice(0, 6); return alts; }); }
function matchQ(p, toks){ return toks.every(alts => alts.some(a => p.h.includes(a) || (!a.includes('.') && a.length > 1 && p.hc.includes(a)) || (a.length >= 4 && p.ab.some(b => a.startsWith(b)))) || (alts.st && p.nn.includes(alts.st))); }
function qScore(p, toks){ let s = 0; toks.forEach(alts => { if (!alts.some(a => p.nn.includes(a))) s += 3; else if (!alts.some(a => new RegExp('(^|[\\s/(x-])' + reEsc(a)).test(p.nn))) s += 1; }); if (toks[0] && !toks[0].some(a => p.nn.startsWith(a))) s += .5; return s; }

async function loadCatalog(){
  const getJ = (u, d) => fetch(u, { cache:'no-cache' }).then(r => r.json()).catch(() => d);
  const [prods, atlas, fotos, alq] = await Promise.all([getJ('products.json', []), getJ('img/atlas.json', {}), getJ('fotos.json', {}), getJ('alquimia.json', {})]);
  P = Array.isArray(prods) ? prods : []; ATLAS = atlas || {};
  const alqOf = k => k ? (alq[k] || alq[String(k).toUpperCase()] || '') : '';
  BY.clear();
  P.forEach(p => {
    const f = fotos[p.id]; if (typeof f === 'string' && !/supabase\.co/.test(p.i || '')) p.i = f;
    if (p.v) p.v.forEach(v => { const g = v.m && fotos[v.m]; if (typeof g === 'string' && !/supabase\.co/.test(v.i || '')) v.i = g; v.a = alqOf(v.k); });
    if (!p.i && p.v) p.i = (p.v.find(v => v.i) || {}).i || '';
    if (!p.a) p.a = alqOf(p.k);
    p.ab = [...new Set((p.n.match(/[A-Za-zÁÉÍÓÚÑáéíóúñ]{3,}\.|[A-Za-zÁÉÍÓÚÑáéíóúñ]{3,}(?=\/)/g) || []).map(w => norm(w).replace('.', '')))];
    p.nn = norm(p.n);
    p.h = norm([p.n, p.b, p.k, p.s, p.c, poleAlias(p), p.a].concat(p.v ? p.v.flatMap(v => [v.l, v.k, v.a]) : []).join(' ')); p.hc = p.h.replace(/[\s.]/g, '');
    if (p.o == null) p.o = p.r ? 20 + p.r : 1e5;
    BY.set(p.id, p);
  });
}
const webPrice = (p, v) => p.v ? p.v[v].p : p.p;
const unitOf = (p, v) => { const lab = p.v ? p.v[v].l : ''; return (/metro/i.test(lab) || (p.u === 'm' && !/rollo|unidad/i.test(lab))) ? 'm' : 'u'; };
const priceOf = (p, v) => r2(webPrice(p, v) * factor());
function toItem(p, v, q){ const vv = p.v ? p.v[v] : null; return { id:p.id, vk:vv ? vv.k || '' : '', vl:vv ? vv.l : '', n:p.n, b:p.b || '', k:(vv ? vv.k : p.k) || '', a:(vv ? vv.a : p.a) || '', u:unitOf(p, v), q, p:priceOf(p, v) }; }
function resolve(it){
  const p = BY.get(it.id); if (!p) return null; if (!p.v) return { p, v:0 };
  let v = p.v.findIndex(x => x.l === it.vl && (x.k || '') === (it.vk || ''));
  if (v < 0) v = p.v.findIndex(x => x.l === it.vl); if (v < 0 && it.vk) v = p.v.findIndex(x => x.k === it.vk);
  return v < 0 ? null : { p, v };
}
/* el precio siempre es el de hoy con la letra elegida; lo que ya no está en el catálogo conserva el último precio */
/* it.pf: precio puesto a mano (o artículo suelto). E.frz: pedido confirmado, los precios quedan como se confirmaron */
const priceNow = it => { if (it.pf || E.frz) return Number(it.p) || 0; const r = resolve(it); return r ? priceOf(r.p, r.v) : Number(it.p) || 0; };
const subtotal = () => E.items.reduce((s, it) => s + priceNow(it) * it.q, 0);
const ENVIO = 'Envío a domicilio';
const envioOf = e => e.entrega === ENVIO ? Math.max(0, Number(e.envio) || 0) : 0;
const total = () => r2(subtotal() * (1 - (E.descuento || 0) / 100) + envioOf(E));
const numIn = v => typeof v === 'number' ? Math.max(0, v || 0) : Math.max(0, parseFloat(String(v).replace(/\./g, '').replace(',', '.')) || 0);
/* envío: zona (si hay cargadas) y costo, que se puede escribir a mano. o = pedido o borrador de datos; pre = prefijo de los data-* */
function envioHTML(o, pre){
  return `${S.zonas.length ? `<div class="zonas" role="group" aria-label="Zona de envío">${S.zonas.map((z, i) => `<button type="button" data-${pre}zona="${i}" aria-pressed="${o.envio_zona === z.nombre}">${esc(z.nombre)}<small>${money(z.precio)}</small></button>`).join('')}</div>` : ''}
    <div class="two"><label class="fld">Zona o barrio<input type="text" data-${pre}f="envio_zona" maxlength="60" value="${esc(o.envio_zona || '')}" placeholder="Ej.: Centro"></label><label class="fld">Costo del envío $<input type="text" inputmode="numeric" data-${pre}f="envio" value="${o.envio ? String(o.envio).replace('.', ',') : ''}" placeholder="0"></label></div>`;
}
const qtyIn = id => E.items.filter(it => it.id === id).reduce((s, it) => s + it.q, 0);

function renderRubros(){
  const rep = {}; P.forEach(p => { if (ATLAS[p.i] && p.r && (!rep[p.c] || p.r < rep[p.c].r)) rep[p.c] = p; });
  const have = new Set(P.map(p => p.c));
  $('#rubros').innerHTML = `<button type="button" class="rb all" data-rubro="" aria-pressed="${!S.rubro}">Lo más pedido</button>` +
    RUBROS.filter(r => have.has(r)).map(r => `<button type="button" class="rb" data-rubro="${esc(r)}" aria-pressed="${S.rubro === r}"><i style="${rep[r] ? phStyle(rep[r]) : ''}"></i>${esc(r)}</button>`).join('');
}
function compute(){
  let arr = P; const toks = qToks(S.q);
  if (S.rubro) arr = arr.filter(p => p.c === S.rubro);
  if (toks.length) arr = arr.filter(p => matchQ(p, toks));
  /* marcas y tipos que hay en lo que se está viendo (para los filtros) */
  S.inBrand = arr; if (S.brand) arr = arr.filter(p => p.b === S.brand);
  S.inSub = arr; if (S.sub) arr = arr.filter(p => p.s === S.sub);
  S.grouped = !!S.rubro && !toks.length && !S.sub;
  if (S.grouped){ const best = {}; arr.forEach(p => { if (best[p.s] == null || p.o < best[p.s]) best[p.s] = p.o; });
    return arr.slice().sort((a, b) => best[a.s] - best[b.s] || (a.s || '').localeCompare(b.s || '', 'es') || a.o - b.o || a.n.localeCompare(b.n, 'es')); }
  if (toks.length){ arr.forEach(p => p._s = qScore(p, toks)); arr = arr.slice().sort((a, b) => a._s - b._s || (a.r || 1e5) - (b.r || 1e5) || a.n.localeCompare(b.n, 'es')); }
  else arr = arr.slice().sort(S.rubro ? (a, b) => a.o - b.o || a.n.localeCompare(b.n, 'es') : (a, b) => (a.r || 1e5) - (b.r || 1e5));
  return arr;
}
function renderFilt(){
  const el = $('#filt'), cnt = (L, k) => { const c = {}; L.forEach(p => { if (p[k]) c[p[k]] = (c[p[k]] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es')); };
  if (!S.rubro && !S.q){ el.hidden = true; return; }
  const bs = cnt(S.inBrand || [], 'b'), ss = cnt(S.inSub || [], 's');
  const row = (lab, key, cur, L) => L.length > 1 || cur ? `<div class="fr"><span>${lab}</span><div class="fc"><button type="button" data-${key}="" aria-pressed="${!cur}">${key === 'brand' ? 'Todas' : 'Todo'}</button>${L.map(([v, n]) => `<button type="button" data-${key}="${esc(v)}" aria-pressed="${cur === v}">${esc(v)}<i class="num">${n}</i></button>`).join('')}</div></div>` : '';
  el.innerHTML = row('Marca', 'brand', S.brand, bs) + row('Tipo', 'sub', S.sub, ss); el.hidden = !el.innerHTML;
}
function cardHTML(p){
  const multi = p.v && p.v.length > 1, q = qtyIn(p.id), st = phStyle(p, true);
  const per = p.v && p.v.find(v => /metro/i.test(v.l));
  const pr = per ? money(r2(per.p * factor())) + ' /m' : money(r2(p.p * factor())) + (p.u === 'm' && !multi ? ' /m' : '');
  const dm = multi ? dimsOf(p) : null, cd = dm && dm.D.find(d => d.color);
  const dots = cd ? `<span class="pc-dots" aria-hidden="true">${[...new Set(dm.rows.map(r => r[cd.j]))].slice(0, 9).map(c => `<i style="background:${swOf(c)}"></i>`).join('')}</span>` : '';
  return `<article class="pc${q ? ' in-tk' : ''}" data-card="${esc(p.id)}">
    <button class="pc-hit" type="button" data-add="${esc(p.id)}" aria-label="Agregar ${esc(p.n)}">
      <span class="pc-ph">${st ? `<span class="ph" style="${st}"></span>` : `<span class="none">${esc(p.b || p.s || 'Casa Edel')}</span>`}${dots}</span>
      <span class="pc-b"><span class="pc-n">${esc(p.n)}</span><span class="pc-m">${[p.b, p.a ? 'cód. ' + p.a : p.k].filter(Boolean).map(esc).join(' · ')}</span></span>
    </button>
    <div class="pc-f"><span class="pc-p num">${multi && !per ? '<small>desde</small>' : ''}${pr}${multi ? `<small>${p.v.length} opciones${q ? ' · ' + q + ' en el pedido' : ''}</small>` : ''}</span>
      ${!multi && q ? `<span class="pc-q"><button type="button" data-less="${esc(p.id)}" aria-label="Quitar uno">−</button><input class="num" inputmode="numeric" value="${q}" data-cq="${esc(p.id)}" aria-label="Cantidad de ${esc(p.n)}"><button type="button" data-add="${esc(p.id)}" aria-label="Sumar uno">+</button></span>`
        : `<button class="pc-add" type="button" data-add="${esc(p.id)}" tabindex="-1" aria-hidden="true">+</button>`}</div>
  </article>`;
}
/* opciones de un producto separadas en partes (color, medida, presentación) para elegir de a una */
const COLOR_RE = /(?:^|\s)(verde\/amarill[oa]|blanc[oa]|negr[oa]|gris|marfil|arena|roj[oa]|azul|verde|amarill[oa]|naranja|celeste|violeta|n[ií]quel|plata|beige|marr[oó]n|transparente|acero|grafito|bronce)(?=\s|$)/i;
const SW = { blan:'#ffffff', negr:'#1c1c1c', gris:'#9aa0a6', marf:'#efe6cf', aren:'#d8c7a4', rojo:'#d0362b', roja:'#d0362b', azul:'#2b59c3', verd:'#2f9e44', amar:'#f2c94c', nara:'#f08a24', cele:'#6cc3ea', viol:'#8e5bd6', niqu:'#b9bcc0', plat:'#c9ccd1', beig:'#e9dcc0', marr:'#7a4a2b', tran:'linear-gradient(135deg,#fff,#dfe7ef)', acer:'#a7adb4', graf:'#4a4d52', bron:'#b08d57' };
const colorWord = t => { const m = (' ' + t + ' ').match(COLOR_RE); return m ? m[1] : ''; };
const swOf = t => { const n = norm(colorWord(t) || t); return /verde\/amar/.test(n) ? 'linear-gradient(90deg,#2f9e44 50%,#f2c94c 50%)' : SW[n.slice(0, 4)] || '#d5d5d0'; };
const cap = t => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
function dimsOf(p){
  if (p._d !== undefined) return p._d;
  const parts = p.v.map(v => v.l.split(' · ')); let rows, D = [];
  if (parts.every(x => x.length > 1 && x.length === parts[0].length)){
    rows = parts;
    for (let j = 0; j < parts[0].length; j++){ const col = parts.map(x => x[j]); if (new Set(col).size < 2) continue;
      const color = col.every(x => colorWord(x));
      D.push({ j, color, name: col.every(x => /rollo|metro/i.test(x)) ? 'Presentación' : color ? 'Color' : col.every(x => /^\d+([.,]\d+)?\s*A$/i.test(x)) ? 'Amperaje' : /\d/.test(col[0]) ? 'Medida' : 'Opción' }); }
  } else if (p.v.every(v => colorWord(v.l))){
    rows = p.v.map(v => { const c = colorWord(v.l); return [cap(c), (' ' + v.l + ' ').replace(new RegExp('\\s' + c.replace('/', '\\/') + '(?=\\s)', 'i'), ' ').replace(/\s+/g, ' ').trim()]; });
    if (new Set(rows.map(r => r[0])).size > 1) D.push({ j:0, color:true, name:'Color' });
    if (new Set(rows.map(r => r[1])).size > 1) D.push({ j:1, name:'Medida' });
  }
  if (!D.length){ rows = p.v.map(v => [v.l]); D = [{ j:0, name:'Opción' }]; }
  return (p._d = { rows, D });
}
let PD = null;   // { id, sel:[valor por parte], q }
const pdVar = (dm, sel) => dm.rows.findIndex(r => dm.D.every((d, i) => r[d.j] === sel[i]));
function openPD(id){
  const p = BY.get(id); if (!p) return; const dm = dimsOf(p);
  /* arranca en la opción que ya está en el pedido, o en la primera */
  const has = E.items.find(it => it.id === id), start = Math.max(0, has ? p.v.findIndex(v => v.l === has.vl) : 0);
  PD = { id, sel: dm.D.map(d => dm.rows[start][d.j]), q: 1 }; renderPD(); if (!$('#pd').open) $('#pd').showModal();
  if (matchMedia('(pointer:fine)').matches){ const i = $('#pdQ'); i.focus(); i.select(); }
}
function renderPD(){
  const p = BY.get(PD.id), dm = dimsOf(p), vi = pdVar(dm, PD.sel), v = p.v[vi], st = phV(p, vi, true), u = unitOf(p, vi);
  const mine = E.items.map((it, i) => [it, i]).filter(x => x[0].id === p.id);
  $('#pd').innerHTML = `<div class="pd-in"><div class="pd-ph">${st ? `<span class="ph" style="${st}"></span>` : ''}</div>
    <div class="pd-b"><button class="dw-x pd-x" type="button" data-pd="x" aria-label="Cerrar">${IC.x}</button>
      <p class="pd-m">${[p.b, v.a ? 'cód. ' + v.a : v.k].filter(Boolean).map(esc).join(' · ')}</p><h3>${esc(p.n)}</h3>
      ${dm.D.map((d, i) => { const vals = [...new Set(dm.rows.map(r => r[d.j]))];
        return `<div class="pd-d"><p>${d.name}: <b>${esc(d.color ? cap(colorWord(PD.sel[i]) || PD.sel[i]) : PD.sel[i])}</b></p><div class="pd-c${d.color ? ' col' : ''}" role="radiogroup" aria-label="${d.name}">${vals.map(val => {
          const ok = dm.rows.some(r => r[d.j] === val && dm.D.every((o, k) => k === i || r[o.j] === PD.sel[k]));
          const n = mine.filter(x => { const r = dm.rows[p.v.findIndex(z => z.l === x[0].vl)]; return r && r[d.j] === val; }).reduce((a, x) => a + x[0].q, 0);
          return `<button type="button" role="radio" aria-checked="${PD.sel[i] === val}" class="${ok ? '' : 'off'}" data-pdd="${i}" data-pdv="${esc(val)}" title="${esc(val)}">${d.color ? `<i style="background:${swOf(val)}"></i>` : esc(val)}${n ? `<em class="num">${n}</em>` : ''}</button>`; }).join('')}</div></div>`; }).join('')}
      <div class="pd-buy"><div class="pd-pr num">${money(priceOf(p, vi))}<small>${u === 'm' ? 'el metro' : /rollo/i.test(v.l) ? 'el rollo' : 'cada uno'}</small></div>
        <div class="st big"><button type="button" data-pd="less" aria-label="Quitar uno">−</button><input id="pdQ" class="num" inputmode="numeric" value="${PD.q}" aria-label="Cantidad"><button type="button" data-pd="more" aria-label="Sumar uno">+</button></div>
        <button class="b b-main" type="button" data-pd="add">Agregar${u === 'm' ? ' metros' : ''}</button></div>
      ${mine.length ? `<div class="pd-has"><p>Ya en el pedido</p><ul>${mine.map(([it, i]) => `<li><span>${esc(it.vl)}</span><b class="num">${qtyWord(it)}</b><button class="lk red" type="button" data-pdrm="${i}">Quitar</button></li>`).join('')}</ul></div>` : ''}
      <button class="b b-quiet pd-done" type="button" data-pd="x">Listo</button></div></div>`;
}
function pdAdd(){
  const p = BY.get(PD.id), vi = pdVar(dimsOf(p), PD.sel), i = $('#pdQ'), n = Math.min(99999, Math.max(1, parseInt(i.value) || 1));
  const it = toItem(p, vi, n), ex = E.items.find(x => x.id === it.id && x.vl === it.vl);
  if (ex) ex.q = Math.min(99999, ex.q + n); else E.items.push(it);
  PD.q = 1; touch(); renderTicket(); refreshCard(p.id); renderPD(); toast(`Agregado: ${qtyWord(Object.assign({}, it, { q:n }))} · ${it.vl}`);
  const q = $('#pdQ'); if (matchMedia('(pointer:fine)').matches){ q.focus(); q.select(); }
}
$('#pd').addEventListener('click', e => {
  if (e.target === $('#pd')){ $('#pd').close(); return; }
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset, p = BY.get(PD.id), dm = dimsOf(p);
  if (d.pd === 'x'){ $('#pd').close(); return; }
  if (d.pdd !== undefined){ const i = Number(d.pdd), sel = PD.sel.slice(); sel[i] = d.pdv;
    if (pdVar(dm, sel) < 0){ const r = dm.rows.find(r => r[dm.D[i].j] === d.pdv); PD.sel = dm.D.map(o => r[o.j]); } else PD.sel = sel;
    PD.q = Math.max(1, parseInt($('#pdQ').value) || 1); renderPD(); if (matchMedia('(pointer:fine)').matches){ const q = $('#pdQ'); q.focus(); q.select(); } return; }
  if (d.pd === 'less' || d.pd === 'more'){ const i = $('#pdQ'); i.value = PD.q = Math.max(1, (parseInt(i.value) || 1) + (d.pd === 'more' ? 1 : -1)); return; }
  if (d.pd === 'add'){ pdAdd(); return; }
  if (d.pdrm !== undefined){ E.items.splice(Number(d.pdrm), 1); touch(); renderTicket(); refreshCard(p.id); renderPD(); }
});
$('#pd').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'pdQ'){ e.preventDefault(); pdAdd(); } });
$('#pd').addEventListener('close', () => { PD = null; if (matchMedia('(pointer:fine)').matches) $('#q').focus(); });

function renderGrid(reset = true){
  if (reset){ S.list = compute(); S.shown = 0; S.lastSub = null; $('#grid').innerHTML = ''; renderFilt();
    if (S.grouped){ S.subN = {}; S.list.forEach(p => S.subN[p.s] = (S.subN[p.s] || 0) + 1); } }
  const next = S.list.slice(S.shown, S.shown + PAGE); S.shown += next.length;
  $('#grid').insertAdjacentHTML('beforeend', next.map(p => { let h = '';
    if (S.grouped && p.s !== S.lastSub){ S.lastSub = p.s; h = `<h2 class="gh"><button type="button" data-sub="${esc(p.s)}">${esc(p.s || 'Otros')}</button><small class="num">${S.subN[p.s]} ${S.subN[p.s] === 1 ? 'artículo' : 'artículos'}</small></h2>`; }
    return h + cardHTML(p); }).join(''));
  if (!S.list.length) $('#grid').innerHTML = `<div class="empty"><h3>No hay nada con “${esc(S.q)}”</h3><p>Probá con otra palabra, la marca o el código${S.rubro ? `, o <button class="lk" type="button" data-rubro="">buscá en todos los rubros</button>` : ''}.</p></div>`;
  $('#more').hidden = S.shown >= S.list.length;
  $('#catT').textContent = S.q ? `“${S.q}”${S.rubro ? ' en ' + S.rubro : ''}` : [S.rubro, S.brand, S.sub].filter(Boolean).join(' · ') || 'Lo más pedido';
  $('#catN').textContent = S.list.length ? `${S.list.length.toLocaleString('es-AR')} artículos` + (S.q && S.list.length && !(S.list[0].v && S.list[0].v.length > 1) ? ' · Enter agrega el primero y te deja escribir la cantidad' : '') : '';
  document.querySelectorAll('.rb').forEach(b => b.setAttribute('aria-pressed', b.dataset.rubro === S.rubro));
}
function refreshCard(id){ const el = document.querySelector(`[data-card="${CSS.escape(id)}"]`), p = BY.get(id); if (el && p) el.outerHTML = cardHTML(p); }

/* ---------- el pedido ---------- */
function touch(){ E.dirty = true; if (!S.view) ls.set('ce-mos-borrador', E); }
function setE(e){ E = e; ls.set('ce-mos-borrador', E.items.length || E.numero ? E : null); renderTicket(); if (P.length) renderGrid(); }
function fromOrder(o){
  return Object.assign(blank(), { numero:o.numero, estado:o.estado, origen:o.origen, cliente:o.cliente || '', cod_cliente:o.cod_cliente || null, telefono:o.telefono || '', direccion:o.direccion || '', envio:Number(o.envio) || 0, envio_zona:o.envio_zona || '',
    entrega:o.entrega || 'Retiro en el local', nota:o.nota || '', descuento:Number(o.descuento) || 0, letra:o.letra || 'P', pago:o.pago || '', pago_medio:o.pago_medio || '', validez_dias:Number(o.validez_dias) || 0, frz:o.estado === 'confirmado', creado:o.creado, prueba:o.prueba, usuario:o.usuario || '', items:(o.items || []).map(it => Object.assign({}, it)) });
}
function addItem(p, v, n = 1){
  const it = toItem(p, v, n), ex = E.items.find(x => x.id === it.id && x.vl === it.vl);
  if (ex) ex.q = Math.min(99999, ex.q + n); else E.items.push(it);
  touch(); renderTicket(); refreshCard(p.id);
}
function setQty(p, v, n){
  const vl = p.v ? p.v[v].l : '', i = E.items.findIndex(x => x.id === p.id && x.vl === vl);
  n = Math.min(99999, Math.max(0, Math.round(n) || 0));
  if (n <= 0){ if (i > -1) E.items.splice(i, 1); } else if (i > -1) E.items[i].q = n; else E.items.push(toItem(p, v, n));
  touch(); renderTicket(); refreshCard(p.id);
}
/* solo con el teclado (Enter en el buscador): el cursor queda en la cantidad; se escribe el número y Enter vuelve al buscador */
function focusQty(id){ const c = document.querySelector(`[data-card="${CSS.escape(id)}"]`), i = c && c.querySelector('[data-cq]'); if (i){ i.focus(); i.select(); } }
const unitWord = it => it.u === 'm' ? 'el metro' : /rollo/i.test(it.vl || '') ? 'el rollo' : 'c/u';
const qtyWord = it => it.u === 'm' ? `${it.q} m` : /rollo/i.test(it.vl || '') ? `${it.q} ${it.q === 1 ? 'rollo' : 'rollos'}` : `${it.q} u.`;
const depOf = n => (S.dep.puede && n && S.dep.env[n]) || null;

function condHTML(){
  const row = (tipo, lab) => `<div class="cond-row" role="radiogroup" aria-label="${lab}"><span>${lab}</span>${S.conds.filter(c => c.tipo === tipo).map(c =>
    `<button type="button" class="ck${E.cli_letra === c.letra ? ' suya' : ''}" role="radio" aria-checked="${E.letra === c.letra}" data-letra="${c.letra}" title="${esc(condTxt(c))}${E.cli_letra === c.letra ? ' · la del cliente' : ''}"><b>${c.letra}</b><small>${Number(c.pct) ? Number(c.pct) + '%' : 'lista'}</small></button>`).join('')}</div>`;
  return `<div class="cond">${row('CTD', 'Contado')}${row('VFF', 'Cuenta corriente')}</div>
    <p class="cond-say"><b>${esc(E.letra)}</b> · ${esc(condTxt(cond(E.letra)))}${cond(E.letra).tipo === 'VFF' ? ' · 30 días' : ''}</p>`;
}
function totalsHTML(){
  const s = subtotal(), d = E.descuento || 0, ev = envioOf(E);
  return `${d > 0 || ev > 0 ? `<div class="tot-sub"><span>Subtotal</span><span class="num">${money(s)}</span></div>` : ''}${d > 0 ? `<div class="tot-sub"><span>Descuento extra ${String(d).replace('.', ',')} %</span><span class="num">− ${money(s * d / 100)}</span></div>` : ''}${ev > 0 ? `<div class="tot-sub"><span>Envío${E.envio_zona ? ' · ' + esc(E.envio_zona) : ''}</span><span class="num">${money(ev)}</span></div>` : ''}
    <div class="tot"><span>${E.items.length} ${E.items.length === 1 ? 'artículo' : 'artículos'} · IVA incluido</span><b class="num">${money(total())}</b></div>`;
}
function renderTicket(){
  const e = E, has = e.items.length > 0, x = depOf(e.numero);
  const lines = e.items.map((it, i) => { const r = resolve(it), pr = priceNow(it), st = r ? phV(r.p, r.v) : '';
    return `<li class="ln"><div class="ln-ph">${st ? `<span class="ph" style="${st}"></span>` : ''}</div>
      <div><p class="ln-n">${esc(it.n)}${it.vl ? ' · ' + esc(it.vl) : ''}</p><p class="ln-m">${[it.b, it.a ? 'cód. ' + it.a : it.k].filter(Boolean).map(esc).join(' · ')}</p></div>
      <div class="ln-t num">${money(pr * it.q)}</div>
      ${r || it.pf ? '' : '<span class="gone">Ya no está en el catálogo: queda con el último precio</span>'}
      <div class="ln-c"><div class="st"><button type="button" data-dec="${i}" aria-label="Quitar uno">−</button><input class="num" inputmode="numeric" value="${it.q}" data-q="${i}" aria-label="Cantidad"><button type="button" data-inc="${i}" aria-label="Sumar uno">+</button></div>
        <span class="ln-u num">${money(pr)} ${unitWord(it)}</span><button class="ln-x" type="button" data-rm="${i}" aria-label="Quitar ${esc(it.n)}">${IC.x}</button></div></li>`; }).join('');
  $('#tk').innerHTML = `
    <div class="tk-h"><h2>${e.numero ? `Pedido <span class="num">${esc(e.numero)}</span>` : 'Pedido nuevo'}${e.numero ? `<span class="tag ${e.estado}">${ESTADOS[e.estado] || ''}</span>` : ''}</h2>
      <span style="display:flex;align-items:center;gap:6px">${has || e.numero ? '<button class="lk" type="button" data-act="nuevo">Empezar otro</button>' : ''}<button class="tk-close" type="button" data-act="cerrar" aria-label="Volver al catálogo">${IC.x}</button></span></div>
    <div class="tk-sc">
      <div class="tk-sec" style="border-top:0;padding-top:2px"><div class="tk-lab"><span>Cliente</span>${e.cod_cliente ? '' : '<span>Sin elegir: consumidor final</span>'}</div>
        ${e.cod_cliente ? `<div class="cli-on"><div><b>${esc(e.cliente)}</b><small>Cód. ${e.cod_cliente}${e.cli_letra ? ' · su condición es ' + esc(e.cli_letra) : ''}</small></div><button class="lk" type="button" data-act="nocli">Cambiar</button></div>`
          : `<div class="cli"><input type="search" id="cliQ" value="${esc(e.cliente)}" placeholder="Nombre, código o CUIT del cliente" autocomplete="off" aria-label="Buscar cliente"><ul class="cli-res" id="cliRes" hidden></ul></div>`}
      </div>
      <div class="tk-sec"><div class="tk-lab"><span>Condición de venta</span></div>${condHTML()}</div>
      <div class="tk-sec">${has ? `<ul style="list-style:none;margin:0;padding:0">${lines}</ul>` : `<div class="tk-empty">${IC.pad}<b>Todavía no hay artículos</b>Tocá un producto del catálogo o buscalo y apretá Enter.</div>`}</div>
      ${has || e.numero ? `<div class="tk-sec"><div class="tk-lab"><span>Entrega y contacto</span></div>
        <div class="seg" role="radiogroup" aria-label="Entrega">${['Retiro en el local', 'Envío a domicilio'].map(m => `<button type="button" role="radio" aria-checked="${e.entrega === m}" data-ent="${m}">${m}</button>`).join('')}</div>
        ${e.entrega === ENVIO ? `<label class="fld">Dirección<input type="text" data-f="direccion" maxlength="160" value="${esc(e.direccion)}" placeholder="Calle, número y barrio"></label>${envioHTML(e, '')}` : ''}
        <div class="two"><label class="fld">Celular<input type="tel" data-f="telefono" maxlength="30" value="${esc(e.telefono)}"></label><label class="fld">Descuento extra %<input type="number" min="0" max="100" step="0.5" inputmode="decimal" data-f="descuento" value="${e.descuento || ''}" placeholder="0"></label></div>
        <label class="fld">Nota<textarea data-f="nota" rows="2" maxlength="500">${esc(e.nota)}</textarea></label></div>` : ''}
      ${x ? `<div class="tk-sec"><div class="depok"><span>En el depósito: <b class="num">${esc(x.id)}</b> · ${DEP_EST[x.estado] || ''}${x.por ? ' · lo mandó ' + esc(x.por) : ''}</span><button class="lk" type="button" data-act="dep" data-again="1">Enviar de nuevo</button></div></div>` : ''}
      ${e.numero ? `<div class="tk-sec"><div class="tk-lab"><span>Estado</span><button class="lk red" type="button" data-act="del">Eliminar pedido</button></div>
        <div class="estados">${Object.keys(ESTADOS).map(k => `<button type="button" data-estado="${k}" aria-pressed="${e.estado === k}">${ESTADOS[k]}</button>`).join('')}</div></div>` : ''}
    </div>
    <div class="tk-f"><div id="tkTot">${totalsHTML()}</div>
      <div class="acts">${S.dep.puede && !x ? `<button class="b b-main" type="button" data-act="dep"${has ? '' : ' disabled'}>${IC.box}Enviar al depósito</button>` : ''}
        <button class="b ${S.dep.puede && !x ? 'b-quiet' : 'b-main'}${S.dep.puede && !x ? '' : ' wide'}" type="button" data-act="guardar" id="bSave"${has ? '' : ' disabled'}>${e.numero && !e.dirty ? 'Guardado ✓' : 'Guardar para después'}</button>
        <button class="b b-wa" type="button" data-act="pdf"${has ? '' : ' disabled'}>${IC.wa}PDF por WhatsApp</button>
        <button class="b b-quiet" type="button" data-act="copiar"${has ? '' : ' disabled'}>Copiar para Alquimia</button></div></div>`;
  bar(); if (S.view) renderView();
}
/* ---------- la hoja del pedido: se ve y se edita todo en el mismo lugar ---------- */
function openView(o){ if (!S.view) S.prev = E; E = fromOrder(o); S.orig = o; S.view = true; S.add = []; closeDrawer(); renderView(); $('#ov').scrollTop = 0; }
function closeView(edit){
  S.view = false; $('#ov').hidden = true;
  if (edit){ S.prev = null; ls.set('ce-mos-borrador', E); } else { E = S.prev || blank(); S.prev = null; }
  renderTicket(); renderGrid();
}
const priceTxt = n => Number(n).toLocaleString('es-AR', { minimumFractionDigits:2, maximumFractionDigits:2 });
function parsePrice(v){ v = String(v).replace(/[^\d.,]/g, ''); if (/^\d+\.\d{1,2}$/.test(v)) return r2(parseFloat(v)); return r2(parseFloat(v.replace(/\./g, '').replace(',', '.')) || 0); }
/* cambia la condición. Los artículos sueltos no están en el catálogo: se les ajusta el precio en la misma proporción */
function setLetra(l){ const k = (1 - cond(l).pct / 100) / (1 - cond(E.letra).pct / 100); E.items.forEach(it => { if (it.pf && !resolve(it)) it.p = r2(it.p * k); }); E.letra = l; E.frz = false; }
/* paso en el que está: 0 presupuesto, 1 confirmado, 2 en el depósito */
const stepOf = () => depOf(E.numero) ? 2 : E.estado === 'confirmado' ? 1 : 0;
function vTotals(){
  const s = subtotal(), d = E.descuento || 0, ev = envioOf(E);
  return `${d > 0 || ev > 0 ? `<p><span>Subtotal</span><span class="num">${money(s)}</span></p>` : ''}${d > 0 ? `<p><span>Descuento extra ${String(d).replace('.', ',')} %</span><span class="num">− ${money(s * d / 100)}</span></p>` : ''}${ev > 0 ? `<p><span>Envío${E.envio_zona ? ' · ' + esc(E.envio_zona) : ''}</span><span class="num">${money(ev)}</span></p>` : ''}
    <p class="big"><span>Total<small>${E.items.length} ${E.items.length === 1 ? 'artículo' : 'artículos'} · IVA incluido</small></span><b class="num">${money(total())}</b></p>`;
}
function vRow(it, i){
  const r = resolve(it), pr = priceNow(it), st = r ? phV(r.p, r.v) : '', loose = !r && it.pf;
  return `<li class="vr"><div class="ln-ph${st ? '' : ' sin'}">${st ? `<span class="ph" style="${st}"></span>` : IC.box}</div>
    <div class="vr-n">${loose ? `<textarea class="ghost" rows="1" data-li="${i}" data-lk="n" data-fk="n${i}" maxlength="240" aria-label="Nombre del artículo">${esc(it.n)}</textarea>` : `<b>${esc(it.n)}</b>`}${it.vl ? `<span class="vl">${colorWord(it.vl) ? `<i style="background:${swOf(it.vl)}"></i>` : ''}${esc(it.vl)}</span>` : ''}
      <small>${[it.b, it.a ? 'cód. ' + it.a : '', it.k].filter(Boolean).map(esc).join(' · ')}${loose && !it.a ? `${it.b || it.k ? ' · ' : ''}<em>no está en el catálogo</em>` : !r && !it.pf ? ' · <em>ya no está en el catálogo</em>' : ''}</small></div>
    <div class="st"><button type="button" data-dec="${i}" data-fk="d${i}" aria-label="Quitar uno">−</button><input class="num" inputmode="numeric" value="${it.q}" data-q="${i}" data-fk="q${i}" aria-label="Cantidad"><button type="button" data-inc="${i}" data-fk="i${i}" aria-label="Sumar uno">+</button></div>
    <div class="vr-p"><label class="pin${it.pf && r ? ' mano' : ''}"><span>$</span><input class="num" inputmode="decimal" value="${priceTxt(pr)}" data-pr="${i}" data-fk="p${i}" aria-label="Precio unitario"></label><small>${unitWord(it)}${it.pf && r ? ` · <button type="button" class="lk" data-act="vprecio" data-i="${i}">volver al de lista</button>` : ''}</small></div>
    <div class="vr-t num">${money(pr * it.q)}</div>
    <button class="ln-x" type="button" data-rm="${i}" aria-label="Quitar ${esc(it.n)}">${IC.x}</button></li>`;
}
function renderView(){
  const e = E, x = depOf(e.numero), el = $('#ov'), step = stepOf(), conf = e.estado === 'confirmado', lost = e.estado === 'perdido';
  const fk = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset.fk : '';
  el.hidden = false;
  const opts = tipo => S.conds.filter(c => c.tipo === tipo).map(c => `<option value="${c.letra}"${e.letra === c.letra ? ' selected' : ''}>${c.letra} · ${Number(c.pct) ? Number(c.pct) + ' % de descuento' : 'precio de lista'}</option>`).join('');
  const seg = (k, ops, cur) => `<div class="seg" role="radiogroup">${ops.map(([v, l]) => `<button type="button" role="radio" aria-checked="${cur === v}" data-vk="${k}" data-vv="${esc(v)}" data-fk="${k}${esc(v)}">${l}</button>`).join('')}</div>`;
  el.innerHTML = `<div class="ov-in">
    <div class="ov-top"><button class="ov-back" type="button" data-act="vvolver">← Pedidos</button>
      <ol class="steps${lost ? ' lost' : ''}" aria-label="En qué paso está">${['Presupuesto', 'Confirmado', 'Depósito'].map((l, i) => `<li class="${i < step ? 'done' : i === step ? 'now' : ''}"${i === step ? ' aria-current="step"' : ''}>${l}</li>`).join('')}</ol></div>
    <header class="ov-h"><div><h1><span class="num">${esc(e.numero)}</span></h1>
      <p>${e.origen === 'web' ? 'Llegó de la web' : e.usuario === 'Claude' ? 'Lo armó Claude' : e.usuario === 'Asistente CRM' ? 'Lo armó el asistente del CRM' : 'Armado en el mostrador'}${e.creado ? ' · ' + ago(e.creado) : ''}${e.usuario && !/^(Claude|Asistente CRM)$/.test(e.usuario) ? ' · lo tocó ' + esc(e.usuario) : ''}${e.prueba ? ' · de prueba' : ''}${lost ? ' · <b class="falta">Perdido</b>' : ''}</p></div><p class="ov-hot"><b class="num" id="vTop">${money(total())}</b><small>Total con IVA</small></p></header>
    <div class="ov-g">
      <section class="ov-main" aria-label="Artículos">
        <ul class="vl-l">${e.items.map(vRow).join('') || '<li class="vr-0">Este pedido quedó sin artículos. Agregá uno acá abajo.</li>'}</ul>
        <div class="vadd"><div class="vadd-i"><input id="vAdd" data-fk="add" type="search" autocomplete="off" spellcheck="false" placeholder="Agregar un artículo: nombre, marca o código" aria-label="Agregar un artículo"><ul class="cli-res" id="vAddRes" hidden></ul></div>
          <button class="lk" type="button" data-act="veditar">Buscar con fotos</button></div>
        <label class="fld">Nota<textarea data-f="nota" data-fk="nota" rows="2" maxlength="500" placeholder="Sale en el presupuesto y en la hoja del depósito">${esc(e.nota)}</textarea></label>
        <div class="ov-tot" id="vTot">${vTotals()}</div>
      </section>
      <aside class="ov-side">
        <div class="vs"><h2>Cliente</h2>
          ${e.cod_cliente ? `<div class="cli-on"><div><b>${esc(e.cliente)}</b><small>Cód. ${e.cod_cliente}</small></div><button class="lk" type="button" data-act="nocli">Cambiar</button></div>`
            : `<div class="cli"><input type="search" id="vCliQ" data-fk="cli" value="${esc(e.cliente)}" placeholder="Nombre, código o CUIT" autocomplete="off" aria-label="Cliente"><ul class="cli-res" id="vCliRes" hidden></ul></div>`}
          <label class="fld">Celular<input type="tel" data-f="telefono" data-fk="tel" maxlength="30" value="${esc(e.telefono)}" placeholder="342 000-0000"></label></div>
        <div class="vs"><h2>Entrega</h2>${seg('entrega', [['Retiro en el local', 'Retira'], [ENVIO, 'Envío']], e.entrega)}
          ${e.entrega === ENVIO ? `<label class="fld${String(e.direccion).trim() ? '' : ' pide'}">Dirección<input type="text" data-f="direccion" data-fk="dir" maxlength="160" value="${esc(e.direccion)}" placeholder="Calle, número y barrio"></label>${envioHTML(e, '')}` : ''}</div>
        <div class="vs"><h2>Pago</h2>${seg('pago', Object.entries(PAGOS).map(([k, l]) => [k, k === 'cuenta' ? 'Cta. cte.' : l]), e.pago)}
          ${e.pago === 'pagado' ? `<div class="chips" role="radiogroup" aria-label="Con qué pagó">${MEDIOS.map(m => `<button type="button" role="radio" aria-checked="${e.pago_medio === m}" data-vk="pago_medio" data-vv="${m}" data-fk="m${m}">${m}</button>`).join('')}</div>` : ''}</div>
        <div class="vs"><h2>Precio</h2>
          <label class="fld">Condición<select data-vsel="letra" data-fk="letra"><optgroup label="Contado">${opts('CTD')}</optgroup><optgroup label="Cuenta corriente">${opts('VFF')}</optgroup></select></label>
          <div class="two"><label class="fld">Descuento extra %<input type="text" inputmode="decimal" data-f="descuento" data-fk="desc" value="${e.descuento ? String(e.descuento).replace('.', ',') : ''}" placeholder="0"></label>
          <label class="fld">Válido<select data-vsel="validez_dias" data-fk="val">${(VALIDEZ.some(v => v[0] === e.validez_dias) ? VALIDEZ : VALIDEZ.concat([[e.validez_dias, e.validez_dias + ' días']])).map(([v, l]) => `<option value="${v}"${v === e.validez_dias ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div></div>
        ${x ? `<div class="depok"><span>En el depósito: <b class="num">${esc(x.id)}</b> · ${DEP_EST[x.estado] || ''}</span><button class="lk" type="button" data-act="dep" data-again="1">Enviar de nuevo</button></div>` : ''}
        <div class="vacts">
          ${conf ? `<button class="b b-main" type="button" data-act="hoja">${IC.box}Descargar hoja para el depósito</button>${S.dep.puede && !x ? '<button class="b b-quiet" type="button" data-act="dep">Enviar al depósito por la app</button>' : ''}`
            : '<button class="b b-main" type="button" data-act="confirmar">Confirmar pedido</button>'}
          <button class="b ${conf ? 'b-quiet' : 'b-wa'}" type="button" data-act="pdf">${IC.wa}Presupuesto en PDF</button>
          <button class="b b-quiet" type="button" data-act="copiar">Copiar para Alquimia</button></div>
        <p class="vmas">${conf || lost ? '<button class="lk" type="button" data-estado="enviado">Volver a presupuesto</button>' : '<button class="lk" type="button" data-estado="perdido">Marcar como perdido</button>'}<button class="lk red" type="button" data-act="del">Eliminar</button></p>
      </aside>
    </div></div>
    <div class="vsave" id="vSave"${e.dirty ? '' : ' hidden'}><span>Hay cambios sin guardar</span><button class="b" type="button" data-act="vdescartar">Descartar</button><button class="b b-main" type="button" data-act="vguardar">Guardar</button></div>`;
  if (fk){ const n = el.querySelector(`[data-fk="${CSS.escape(fk)}"]`); if (n) n.focus({ preventScroll:true }); }
}
/* cambia un renglón sin rehacer la hoja: si se rehace al salir del casillero, se pierde el toque en el botón siguiente */
function softRow(i){
  const li = $('#ov').querySelectorAll('.vr')[i], it = E.items[i]; if (!li || !it) return softView(); const t = document.createElement('ul'); t.innerHTML = vRow(it, i);
  ['.vr-t', '.vr-p small'].forEach(q => { li.querySelector(q).innerHTML = t.querySelector(q).innerHTML; }); li.querySelector('.pin').className = t.querySelector('.pin').className;
  li.querySelector('[data-pr]').value = t.querySelector('[data-pr]').value; li.querySelector('[data-q]').value = it.q; softView();
}
function softView(){ const t = $('#vTot'); if (t){ t.innerHTML = vTotals(); $('#vTop').textContent = money(total()); } const b = $('#vSave'); if (b) b.hidden = !E.dirty; }
/* agregar un artículo sin salir de la hoja: busca en el catálogo y muestra cada opción (medida, color) como un renglón */
function addSearch(q){
  q = q.trim(); S.addQ = q; S.addOn = 0; const toks = qToks(q);
  S.add = []; if (q.length >= 2){
    P.filter(p => matchQ(p, toks)).map(p => [p, qScore(p, toks)]).sort((a, b) => a[1] - b[1] || (a[0].r || 1e5) - (b[0].r || 1e5)).slice(0, 12).forEach(([p]) => {
      if (!p.v) return S.add.push([p, 0]);
      const hit = v => { const h = norm([v.l, v.k, v.a].join(' ')); return toks.filter(al => al.some(a => new RegExp('(^|[^0-9a-z.])' + reEsc(a) + (/\\./.test(a) ? '0*' : '') + '($|[^0-9.])').test(h) || (a.length > 3 && h.includes(a)))).length; };
      const vs = p.v.map((v, i) => [i, hit(v)]), best = Math.max(...vs.map(v => v[1])); vs.filter(v => v[1] === best).slice(0, 6).forEach(v => S.add.push([p, v[0]])); });
    S.add = S.add.slice(0, 14); }
  addRender();
}
function addRender(){
  const ul = $('#vAddRes'); if (!ul) return; ul.hidden = !S.addQ || S.addQ.length < 2; if (ul.hidden) return;
  ul.innerHTML = S.add.map(([p, v], i) => { const vv = p.v && p.v[v], st = phV(p, v); return `<li><button type="button" class="ar${i === S.addOn ? ' on' : ''}" data-vadd="${i}"><span class="ln-ph">${st ? `<span class="ph" style="${st}"></span>` : ''}</span><span><b>${esc(p.n)}${vv ? ' · ' + esc(vv.l) : ''}</b><small>${[p.b, (vv ? vv.a : p.a) ? 'cód. ' + (vv ? vv.a : p.a) : ''].filter(Boolean).map(esc).join(' · ')}</small></span><em class="num">${money(priceOf(p, v))}</em></button></li>`; }).join('')
    + `<li><button type="button" class="ar-0" data-act="vsuelto">+ Agregar “${esc(S.addQ)}” como artículo suelto, con el precio a mano</button></li>`;
  const on = ul.querySelector('.on'); if (on) on.scrollIntoView({ block:'nearest' });
}
function addPick(i){
  const [p, v] = S.add[i], it = toItem(p, v, 1), ex = E.items.findIndex(z => z.id === it.id && z.vl === it.vl), at = ex > -1 ? ex : E.items.length;
  if (ex > -1) E.items[ex].q++; else E.items.push(it);
  S.add = []; S.addQ = ''; touch(); renderView(); const n = $(`#ov [data-q="${at}"]`); if (n){ n.focus(); n.select(); } toast(ex > -1 ? 'Ya estaba: sumé uno' : 'Agregado. Poné la cantidad');
}
/* confirmar: pide el pago y la entrega, que son los dos datos que necesita el depósito */
let CF = null;
function cfOpen(next){ CF = { pago: E.pago || (cond(E.letra).tipo === 'VFF' ? 'cuenta' : ''), pago_medio: E.pago_medio, entrega: E.entrega || 'Retiro en el local', direccion: E.direccion, next }; cfRender(); if (!$('#cf').open) $('#cf').showModal(); }
function cfRender(){
  const f = CF, seg = (k, ops) => `<div class="seg" role="radiogroup">${ops.map(([v, l]) => `<button type="button" role="radio" aria-checked="${f[k] === v}" data-ck="${k}" data-cv="${esc(v)}">${l}</button>`).join('')}</div>`;
  $('#cf').innerHTML = `<form id="cfForm"><div class="cf-h"><h3>Confirmar ${esc(E.numero)}</h3><b class="num">${money(total())}</b></div>
    <div class="lb">¿Cómo está el pago?</div>
    <div class="pagos" role="radiogroup" aria-label="Pago">${[['pagado', 'Pagado', 'No se cobra al entregar'], ['a_pagar', 'A pagar', 'Se cobra antes de entregar'], ['cuenta', 'Cuenta corriente', 'Va a la cuenta del cliente']].map(([v, l, s]) => `<button type="button" role="radio" class="pg-${v}" aria-checked="${f.pago === v}" data-ck="pago" data-cv="${v}"><b>${l}</b><small>${s}</small></button>`).join('')}</div>
    ${f.pago === 'pagado' ? `<div class="chips" role="radiogroup" aria-label="Con qué pagó">${MEDIOS.map(m => `<button type="button" role="radio" aria-checked="${f.pago_medio === m}" data-ck="pago_medio" data-cv="${m}">${m}</button>`).join('')}</div>` : ''}
    <div class="lb">Entrega</div>${seg('entrega', [['Retiro en el local', 'Retira'], [ENVIO, 'Envío']])}
    ${f.entrega === ENVIO ? `<label>Dirección<input type="text" data-cfi="direccion" maxlength="160" value="${esc(f.direccion)}" placeholder="Calle, número y barrio"></label>` : ''}
    <p class="err" id="cfErr" role="alert"></p>
    <div class="two"><button class="b b-quiet" type="button" data-cact="no">Cancelar</button><button class="b b-main" type="submit">Confirmar</button></div></form>`;
}
$('#cf').addEventListener('input', e => { if (e.target.dataset.cfi && CF) CF[e.target.dataset.cfi] = e.target.value; });
$('#cf').addEventListener('click', e => { const t = e.target.closest('button'); if (!t || !CF) return; const d = t.dataset;
  if (d.cact === 'no'){ $('#cf').close(); return; } if (d.ck){ CF[d.ck] = d.cv; cfRender(); const n = $(`#cf [data-ck="${d.ck}"][data-cv="${CSS.escape(d.cv)}"]`); if (n) n.focus(); } });
$('#cf').addEventListener('close', () => { CF = null; });
$('#cf').addEventListener('submit', async e => { e.preventDefault(); const f = CF, err = m => { $('#cfErr').textContent = m; };
  if (!f.pago) return err('Elegí cómo está el pago.'); if (f.entrega === ENVIO && !String(f.direccion).trim()) return err('Falta la dirección del envío.');
  const b = e.target.querySelector('[type=submit]'); b.disabled = true; b.textContent = 'Confirmando…';
  try { Object.assign(E, { pago:f.pago, pago_medio: f.pago === 'pagado' ? f.pago_medio : '', entrega:f.entrega, direccion:f.direccion }); touch(); await save();
    if (E.estado !== 'confirmado'){ const o = await staff('estado', { numero:E.numero, estado:'confirmado' }); E.estado = o.estado; } E.frz = true; S.orig = null;
    $('#cf').close(); renderTicket(); loadOrders(); toast('Confirmado: ' + E.numero); if (f.next) f.next(); }
  catch { b.disabled = false; b.textContent = 'Confirmar'; err('No se pudo confirmar. Probá de nuevo.'); } });
/* hoja para el depósito: sin precios, con el cartel de pago grande */
function hojaHTML(){
  const e = E, env = e.entrega === ENVIO, g = {}; e.items.forEach(it => (g[it.b || 'Varios'] = g[it.b || 'Varios'] || []).push(it));
  const acc = env ? 'ENVIAR' : 'ENTREGAR', med = { Efectivo:'en efectivo', Transferencia:'por transferencia', 'Mercado Pago':'con Mercado Pago', Tarjeta:'con tarjeta' }[e.pago_medio];
  const [t, s] = e.pago === 'pagado' ? ['PAGADO · ' + acc, `Ya pagó${med ? ' ' + med : ''}. No cobrar.`] : e.pago === 'cuenta' ? ['CUENTA CORRIENTE · ' + acc, 'Va a la cuenta del cliente. No cobrar.'] : ['A PAGAR ' + money(total()), `Cobrar antes de ${env ? 'dejar el pedido' : 'entregar'}.`];
  return `<div class="pp hd"><div class="hd-t"><img src="img/logo-casaedel.png"><h1>PARA ARMAR</h1></div>
    <div class="hd-i"><div><small>Cliente</small><b>${esc(e.cliente || 'Consumidor final')}</b></div><div><small>Pedido</small><b class="num">${esc(e.numero)}</b></div><div><small>Fecha</small><b class="num">${new Date().toLocaleDateString('es-AR', { day:'2-digit', month:'2-digit', year:'numeric' })}</b></div><div><small>Artículos</small><b class="num">${e.items.length}</b></div></div>
    <div class="hd-p ${e.pago || 'a_pagar'}"><b class="num">${t}</b><span>${s}</span></div>
    ${env ? `<div class="hd-e"><b>Envío:</b> ${esc(e.direccion)}${e.envio_zona ? ' · ' + esc(e.envio_zona) : ''}${e.telefono ? ' · Tel. ' + esc(e.telefono) : ''}</div>` : ''}
    <table><thead><tr><th style="width:9mm"></th><th style="width:24mm">Cant.</th><th style="width:22mm">Código</th><th>Artículo</th><th style="width:32mm">Ref.</th></tr></thead><tbody>${Object.keys(g).sort((a, b) => a.localeCompare(b, 'es')).map(m => `<tr class="g"><td colspan="5">${esc(m)}</td></tr>` + g[m].map(it => `<tr><td><i class="ck1"></i></td><td class="q num">${qtyWord(it)}</td><td class="c num">${esc(it.a || '-')}</td><td class="a">${esc(it.n)}${it.vl ? ` <span>${esc(it.vl.replace(/ · Por metro.*$/i, ''))}</span>` : ''}</td><td class="ref num">${esc(it.k || '')}</td></tr>`).join('')).join('')}</tbody></table>
    ${e.nota ? `<div class="hd-e"><b>Nota:</b> ${esc(e.nota)}</div>` : ''}
    <div class="hd-f"><div>Armó</div><div>Hora</div><div>Controló</div></div></div>`;
}
async function doHoja(btn){
  if (!E.pago || E.estado !== 'confirmado' || (E.entrega === ENVIO && !String(E.direccion).trim())){ cfOpen(() => { const b = $('#ov [data-act="hoja"]'); if (b) doHoja(b); }); return; }
  btn.disabled = true; btn.textContent = 'Armando la hoja…';
  try { if (E.dirty) await save(); const f = await makePdf('dep'), a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 20000); toast('Hoja descargada: imprimila para el depósito'); }
  catch { toast('No se pudo armar la hoja. Probá de nuevo.'); }
  renderView();
}
function bar(){ const n = E.items.reduce((s, it) => s + 1, 0); $('#tkbar').innerHTML = `<span>${E.numero ? esc(E.numero) + ' · ' : ''}${n ? n + (n === 1 ? ' artículo' : ' artículos') : 'Pedido vacío'}</span>Ver pedido · ${money(total())}`; }
function soft(){ const t = $('#tkTot'); if (t) t.innerHTML = totalsHTML(); const b = $('#bSave'); if (b) b.textContent = 'Guardar para después'; bar(); }

/* cliente: se busca en los clientes de Alquimia (copia diaria) */
let cliT, cliSeq = 0; const cliUl = () => $(S.view ? '#vCliRes' : '#cliRes');
function cliSearch(q){
  clearTimeout(cliT); const ul = cliUl(); if (!ul) return;
  if (q.trim().length < 2){ ul.hidden = true; S.cli = []; return; }
  cliT = setTimeout(async () => { const my = ++cliSeq;
    try { const r = await mos('clientes', { q }); if (my !== cliSeq) return; S.cli = r || []; S.cliOn = -1; cliRender(); } catch {} }, 220);
}
function cliRender(){
  const ul = cliUl(); if (!ul) return; ul.hidden = false;
  ul.innerHTML = S.cli.length ? S.cli.map((c, i) => `<li><button type="button" data-cli="${i}" class="${i === S.cliOn ? 'on' : ''}"><b>${esc(c.nombre)}</b><em>${c.letra ? esc(c.letra) + ' · ' + (Number(c.pct) ? Number(c.pct) + '%' : 'lista') : ''}</em><small>Cód. ${c.cod}${c.localidad ? ' · ' + esc(c.localidad) : ''}</small></button></li>`).join('')
    : '<li><p class="fine" style="padding:8px 9px">No hay clientes con ese dato. Si es consumidor final, dejá escrito el nombre.</p></li>';
}
function cliPick(c){
  E.cliente = c.nombre; E.cod_cliente = c.cod; E.cli_letra = c.letra || '';
  if (!E.telefono && c.telefono) E.telefono = c.telefono;
  if (c.letra && S.conds.some(k => k.letra === c.letra)){ setLetra(c.letra); toast(`${c.nombre}: condición ${c.letra}`); }
  else if (c.letra) toast(`Su condición es ${c.letra}, que no se usa acá: elegí la letra a mano`);
  S.cli = []; touch(); renderTicket(); renderGrid();
}

/* ---------- guardar, PDF, copiar, depósito ---------- */
async function save(){
  const items = E.items.map(it => { const r = resolve(it); const o = r ? toItem(r.p, r.v, it.q) : { id:it.id, vk:it.vk, vl:it.vl, n:it.n, b:it.b, k:it.k, a:it.a, u:it.u, q:it.q }; o.p = r2(priceNow(it)); if (it.pf) o.pf = true; return o; });
  const keep = E.cli_letra;
  const o = await mos('guardar', { numero: E.numero || null, items, descuento: E.descuento || 0, cliente: E.cliente.trim(), telefono: E.telefono.trim(), direccion: E.direccion.trim(), entrega: E.entrega, envio: envioOf(E), envio_zona: E.entrega === ENVIO ? String(E.envio_zona || '').trim() : '', nota: E.nota.trim(), letra: E.letra, cod_cliente: E.cod_cliente, pago: E.pago, pago_medio: E.pago_medio, validez_dias: E.validez_dias, prueba: PREVIA });
  if (!o || o.error) throw new Error('guardar');
  E = fromOrder(o); E.cli_letra = keep; if (!S.view) ls.set('ce-mos-borrador', E);
  return E;
}
function codesText(){
  const c = cond(E.letra), L = [`Pedido ${E.numero || 'sin guardar'}${E.cliente ? ' · ' + E.cliente : ''}${E.cod_cliente ? ' (cód. ' + E.cod_cliente + ')' : ''}`, `Condición ${E.letra}: ${condTxt(c)}`, ''];
  E.items.forEach(it => L.push(`${it.a || it.k || 'sin código'}\t${qtyWord(it)}\t${it.n}${it.vl ? ' · ' + it.vl : ''}\t${money(priceNow(it))}`));
  L.push('', `Total: ${money(total())}${E.descuento ? ` (con ${E.descuento} % de descuento extra)` : ''}`);
  return L.join('\n');
}
let h2p = null;
const loadH2P = () => h2p || (h2p = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/html2pdf.bundle.min.js'; s.onload = ok; s.onerror = () => { h2p = null; no(new Error('pdf')); }; document.head.appendChild(s); }));
const plata = (n, dec) => '$ ' + Number(n).toLocaleString('es-AR', { minimumFractionDigits: dec ? 2 : 0, maximumFractionDigits: dec ? 2 : 0 });
function pdfHTML(){
  const e = E, hoy = new Date(), sub = subtotal(), dto = sub * (e.descuento || 0) / 100, c = cond(e.letra), ev = envioOf(e);
  const fmt = d => d.toLocaleDateString('es-AR', { day:'2-digit', month:'2-digit', year:'numeric' });
  const rows = e.items.map(it => { const u = priceNow(it);
    return `<tr><td class="c1 num">${esc(it.a || '-')}</td><td class="ref num">${esc(it.k || '')}</td><td><div class="nm">${esc(it.n)}${it.vl ? ` <span class="sub">(${esc(it.vl)})</span>` : ''}</div></td><td style="white-space:nowrap">${esc(it.b)}</td><td class="r num">${it.q} ${it.u === 'm' ? 'm' : 'u.'}</td><td class="r num">${plata(u, 1)}</td><td class="r num imp">${plata(u * it.q)}</td></tr>`; }).join('');
  return `<div class="pp"><header><div><img src="img/logo-casaedel.png"><div class="emp"><b>Casa central:</b> Marcial Candioti 2906, Santa Fe. Lun a vie 7:30 a 16:30<br><b>Casa Edel Express:</b> Av. Aristóbulo del Valle 5837, Santa Fe. Lun a vie 8 a 17, sáb 9:30 a 12:30<br><b>WhatsApp:</b> +54 9 342 648-0327</div></div>
    <div class="doc"><h1>PRESUPUESTO</h1><dl><dt>N°</dt><dd>${esc(e.numero)}</dd><dt>Fecha</dt><dd>${fmt(hoy)}</dd><dt>Válido hasta</dt><dd>${fmt(new Date(hoy.getTime() + e.validez_dias * 864e5))}</dd></dl></div></header>
    <div class="client"><div><small>Cliente</small><span>${esc(e.cliente || 'Consumidor final')}</span></div><div><small>Condición</small><span>${c.tipo === 'VFF' ? 'Cuenta corriente' : 'Contado'}</span></div><div><small>Entrega</small><span>${esc(e.entrega === 'Envío a domicilio' ? 'Envío' + (e.direccion ? ': ' + e.direccion : '') : e.entrega || '-')}</span></div><div><small>Artículos</small><span>${e.items.length}</span></div></div>
    <table><thead><tr><th style="width:13mm">Código</th><th style="width:26mm">Ref.</th><th>Artículo</th><th style="width:20mm">Marca</th><th class="r" style="width:15mm">Cant.</th><th class="r" style="width:22mm">P. unitario</th><th class="r" style="width:20mm">Importe</th></tr></thead><tbody>${rows}</tbody></table>
    ${e.nota ? `<div class="miss"><b>Observaciones.</b> ${esc(e.nota)}</div>` : ''}
    <div class="tt"><div class="notes"><h4>Condiciones</h4><ol><li>Precios finales con IVA incluido, ${e.validez_dias ? `válidos por ${e.validez_dias} días` : 'válidos solo por hoy'}.</li><li>Sujeto a confirmación de stock al momento de la compra.</li><li>Retiro en cualquiera de nuestros locales o entrega a coordinar.</li></ol></div>
    <div class="sm"><div class="l"><span>Subtotal</span><span class="num">${plata(sub)}</span></div>${dto ? `<div class="l"><span>Descuento especial ${String(e.descuento).replace('.', ',')}%</span><span class="num">- ${plata(dto)}</span></div>` : ''}
    ${ev > 0 ? `<div class="l"><span>Envío${e.envio_zona ? ' (' + esc(e.envio_zona) + ')' : ''}</span><span class="num">${plata(ev)}</span></div>` : ''}
    <div class="bg"><span>TOTAL</span><b class="num">${plata(sub - dto + ev)}</b></div></div></div></div>`;
}
async function makePdf(kind){
  await loadH2P(); const box = $('#pwPdf'); box.innerHTML = kind === 'dep' ? hojaHTML() : pdfHTML();
  await document.fonts.ready;
  await Promise.all([...box.querySelectorAll('img')].map(im => im.complete ? 0 : new Promise(r => { im.onload = im.onerror = r; })));
  const name = `${kind === 'dep' ? 'Para-armar' : 'Presupuesto'}-${E.numero}-${(E.cliente || 'cliente').normalize('NFD').replace(/[^\w ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 40) || 'cliente'}.pdf`;
  try {
    const blob = await window.html2pdf().set({ margin:0, filename:name, image:{ type:'jpeg', quality:.95 }, html2canvas:{ scale:2, useCORS:true, backgroundColor:'#fff', scrollX:0, scrollY:0 }, jsPDF:{ unit:'mm', format:'a4', orientation:'portrait' }, pagebreak:{ mode:['css'], avoid:'tr' } }).from(box.firstChild).outputPdf('blob');
    return new File([blob], name, { type:'application/pdf' });
  } finally { box.innerHTML = ''; }
}
function waNum(tel){
  let d = String(tel || '').replace(/\D/g, ''); if (d.length < 8) return '';
  if (d.startsWith('549') && d.length >= 12) return d;
  if (d.startsWith('54') && d.length >= 12) d = d.slice(2);
  d = d.replace(/^0+/, '');
  if (d.length === 12) for (const n of [2, 3, 4]) if (d.substr(n, 2) === '15'){ d = d.slice(0, n) + d.slice(n + 2); break; }
  return d.length === 10 ? '549' + d : '';
}
function preOpen(){ let w = null; try { w = window.open('', '_blank'); if (w) w.document.write('<p style="font:16px system-ui;padding:24px">Abriendo WhatsApp…</p>'); } catch {} return w; }
async function doPdf(btn){
  /* celular: comparte el PDF directo (WhatsApp). Compu: lo descarga y, si hay celular cargado, abre el chat del cliente para adjuntarlo. */
  const touchDev = matchMedia('(pointer:coarse)').matches, wa = !touchDev && waNum(E.telefono), w = wa ? preOpen() : null;
  btn.disabled = true; btn.textContent = 'Armando el PDF…';
  try {
    if (!E.numero || E.dirty) await save(); const file = await makePdf(); let shared = false;
    if (touchDev && navigator.canShare && navigator.canShare({ files:[file] })){ try { await navigator.share({ files:[file] }); shared = true; } catch (x){ if (x && x.name === 'AbortError') shared = true; } }
    if (!shared){ const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 20000); }
    if (wa && w){ const nom = E.cliente.trim().split(/\s+/)[0] || ''; try { w.location.replace('https://wa.me/' + wa + '?text=' + encodeURIComponent(`Hola${nom ? ' ' + nom : ''}, te paso el presupuesto ${E.numero} de Casa Edel por ${money(total())}. Cualquier duda avisame.`)); } catch {} }
    if (E.estado === 'nuevo'){ try { const o = await staff('estado', { numero: E.numero, estado: 'enviado' }); E.estado = o.estado; } catch {} }
    toast(wa ? 'PDF descargado. Adjuntalo en el chat.' : shared ? 'PDF listo' : 'PDF descargado');
  } catch { if (w) try { w.close(); } catch {} toast('No se pudo armar el PDF. Probá de nuevo.'); }
  renderTicket(); loadOrders();
}
let DF = null;
function depOpen(again){
  DF = { cliente: E.cliente || '', sucursal: ls.get('ce-dep-suc', S.user && S.user.sucursal === 2 ? 'EX' : 'CE'), modo: /env/i.test(E.entrega) ? 'envio' : 'retira', urgente:'no', notas: E.nota || '', again: !!again };
  depRender(); $('#dep').showModal(); const i = $('#dep [data-df="cliente"]'); if (i && !i.value) i.focus();
}
function depRender(){
  const f = DF, seg = (k, ops) => `<div class="seg" role="radiogroup">${ops.map(([v, l]) => `<button type="button" role="radio" aria-checked="${f[k] === v}" data-dk="${k}" data-dv="${v}">${l}</button>`).join('')}</div>`;
  $('#dep').innerHTML = `<form method="dialog" id="depForm"><h3>Enviar al depósito</h3>
    <p class="fine">${E.items.length} ${E.items.length === 1 ? 'artículo' : 'artículos'}. Cae en “Para armar” de Pedidos con códigos y cantidades${f.again ? '. <b>Ya se había enviado</b>: se manda otra vez' : ''}.</p>
    <label>Cliente<input type="text" data-df="cliente" maxlength="80" value="${esc(f.cliente)}" placeholder="Nombre del cliente"></label>
    <div class="lb">Sucursal</div>${seg('sucursal', [['CE', 'Casa Edel'], ['EX', 'Express']])}
    <div class="lb">Entrega</div>${seg('modo', [['retira', 'Retira ya'], ['envio', 'Envío']])}
    <div class="lb">Urgente</div>${seg('urgente', [['no', 'No'], ['si', 'Sí, urgente']])}
    <label>Notas para el depósito<textarea data-df="notas" rows="2" maxlength="1000">${esc(f.notas)}</textarea></label>
    <p class="err" id="depErr"></p>
    <div class="two"><button class="b b-quiet" type="button" data-dact="no">Cancelar</button><button class="b b-main" type="button" data-dact="ok">Enviar al depósito</button></div></form>`;
}
$('#dep').addEventListener('input', e => { const k = e.target.dataset.df; if (k && DF) DF[k] = e.target.value; });
$('#dep').addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t || !DF) return; const d = t.dataset;
  if (d.dk){ DF[d.dk] = d.dv; depRender(); return; }
  if (d.dact === 'no'){ $('#dep').close(); DF = null; return; }
  if (d.dact === 'ok'){
    const f = DF; if (!f.cliente.trim()){ $('#depErr').textContent = 'Poné el nombre del cliente.'; $('#dep [data-df="cliente"]').focus(); return; }
    t.disabled = true; t.textContent = 'Enviando…';
    try {
      if (!E.numero || E.dirty){ if (!E.cliente.trim()) E.cliente = f.cliente.trim(); await save(); }
      const r = await dep('enviar', { numero: E.numero, cliente: f.cliente.trim(), sucursal: f.sucursal, modo: f.modo, urgente: f.urgente === 'si', notas: f.notas.trim(), de_nuevo: f.again });
      const id = r.id || r.ya; if (!id) throw new Error('no');
      ls.set('ce-dep-suc', f.sucursal); S.dep.env[E.numero] = { id, estado:'PENDIENTE', por: ses.nombre };
      $('#dep').close(); DF = null; toast(r.ya ? 'Ya estaba en el depósito: ' + id : 'Enviado al depósito: ' + id); renderTicket(); loadOrders();
    } catch (x){ t.disabled = false; t.textContent = 'Enviar al depósito'; const m = $('#depErr'); if (m) m.textContent = /prueba|productos|cantidad|encontr/i.test(x.message) ? x.message : 'No se pudo enviar. Probá de nuevo.'; }
  }
});

/* ---------- pedidos de la web y guardados ---------- */
async function loadOrders(){
  try { const [o, d] = await Promise.all([mos('listar'), dep('estado').catch(() => null)]); S.orders = o || []; if (d) S.dep = { puede: !!d.puede, env: d.enviados || {} }; } catch { return; }
  const nw = S.orders.filter(o => o.origen === 'web' && o.estado === 'nuevo').length, ns = S.orders.filter(o => o.origen === 'mostrador' && o.estado === 'nuevo').length;
  $('#nWeb').hidden = !nw; $('#nWeb').textContent = nw; $('#nSaved').hidden = !ns; $('#nSaved').textContent = ns;
  if (S.panel) drawer();
}
function ago(iso){ const m = Math.max(0, (Date.now() - Date.parse(iso)) / 60000); if (m < 1) return 'recién'; if (m < 60) return `hace ${Math.round(m)} min`; if (m < 1440) return `hace ${Math.round(m / 60)} h`; if (m < 2880) return 'ayer'; return new Date(iso).toLocaleDateString('es-AR', { day:'numeric', month:'short' }); }
function drawer(){
  const d = $('#drawer'); d.hidden = false; $('#scrim').hidden = false;
  const mine = S.orders.filter(o => o.origen === S.tab), cnt = k => mine.filter(o => o.estado === k).length, rows = mine.filter(o => S.filt === 'todos' || o.estado === S.filt);
  d.innerHTML = `<div class="dw-h"><h2>Pedidos</h2><button class="dw-x" type="button" data-dw="x" aria-label="Cerrar">${IC.x}</button></div>
    <div class="dw-tabs" role="tablist"><button type="button" role="tab" aria-selected="${S.tab === 'web'}" data-tab="web">Llegaron de la web</button><button type="button" role="tab" aria-selected="${S.tab === 'mostrador'}" data-tab="mostrador">Presupuestos</button></div>
    <div class="dw-chips">${[['nuevo', S.tab === 'web' ? 'Nuevos' : 'Para revisar'], ['enviado', 'Enviados'], ['confirmado', 'Confirmados'], ['perdido', 'Perdidos'], ['todos', 'Todos']].map(([k, l]) => `<button type="button" data-filt="${k}" aria-pressed="${S.filt === k}">${l}${k !== 'todos' ? ' ' + cnt(k) : ''}</button>`).join('')}</div>
    ${rows.length ? `<ul class="dw-l">${rows.map(o => { const x = depOf(o.numero); return `<li><button class="or" type="button" data-open="${esc(o.numero)}"><span class="n num">${esc(o.numero)}</span><span class="w">${esc(o.cliente || 'Sin nombre')}</span><span class="t num">${money(o.total)}</span>
      <span class="m"><span class="tag ${o.estado}">${o.estado === 'nuevo' && o.origen !== 'web' ? 'Para revisar' : ESTADOS[o.estado]}</span>${o.pago ? `<span class="tag pg-${o.pago}">${PAGOS[o.pago]}</span>` : ''}${x ? `<span class="tag dep">Depósito ${esc(x.id)} · ${DEP_EST[x.estado] || ''}</span>` : ''}${o.prueba ? '<span class="tag">Prueba</span>' : ''}<span>${o.n} ${o.n === 1 ? 'artículo' : 'artículos'}</span><span>${ago(o.creado)}</span>${o.letra ? `<span>Letra ${esc(o.letra)}</span>` : ''}${o.entrega ? `<span>${esc(o.entrega)}</span>` : ''}${o.usuario ? `<span>${o.usuario === 'Claude' ? 'Lo armó Claude' : esc(o.usuario)}</span>` : ''}</span></button></li>`; }).join('')}</ul>`
      : `<div class="dw-empty">${S.tab === 'web' ? 'No hay pedidos de la web en este estado. Cuando un cliente toque “Pedir por WhatsApp”, aparece en Nuevos.' : 'Acá quedan los presupuestos que arma Claude y los pedidos que guardes para seguir después.'}</div>`}`;
}
function closeDrawer(){ S.panel = null; $('#drawer').hidden = true; $('#scrim').hidden = true; }
$('#scrim').addEventListener('click', closeDrawer);
$('#drawer').addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
  if (d.dw === 'x') return closeDrawer();
  if (d.tab){ S.tab = d.tab; S.filt = 'nuevo'; return drawer(); }
  if (d.filt){ S.filt = d.filt; return drawer(); }
  if (d.open){
    t.disabled = true;
    try { const o = await mos('abrir', { numero: d.open }); if (o && !o.error) openView(o); else toast('Ese pedido ya no está'); }
    catch { toast('No se pudo abrir el pedido'); t.disabled = false; }
  }
});
/* acciones que piden un segundo toque (no se usan carteles del navegador) */
function sure(btn, msg){ if (btn.dataset.sure) return true; btn.dataset.sure = 1; const old = btn.textContent; toast(msg); setTimeout(() => { if (btn.isConnected) delete btn.dataset.sure; }, 4000); return false; }

/* ---------- toques ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t || t.closest('#drawer,#dep,#in,#pd,#cf')) return; const d = t.dataset;
  if (d.panel){ S.panel = d.panel; S.tab = d.panel; S.filt = 'nuevo'; drawer(); loadOrders(); return; }
  if (t.id === 'who'){ if (sure(t, 'Tocá de nuevo para salir')){ try { rpc('pre_salir', { p_token: ses.token }); } catch {} out(); } return; }
  if (t.id === 'tkbar'){ $('#tk').classList.add('open'); return; }
  if (t.id === 'more'){ renderGrid(false); return; }
  if (d.rubro !== undefined){ S.rubro = d.rubro; S.sub = ''; S.brand = ''; renderGrid(); scrollTo({ top:0 }); return; }
  if (d.brand !== undefined){ S.brand = d.brand; S.sub = ''; renderGrid(); return; }
  if (d.sub !== undefined){ S.sub = d.sub; renderGrid(); scrollTo({ top:0 }); return; }
  if (d.add){ const p = BY.get(d.add); if (!p) return;
    if (p.v && p.v.length > 1) openPD(p.id); else addItem(p, 0);
    return; }
  if (d.less){ const i = E.items.findIndex(it => it.id === d.less); if (i > -1){ if (E.items[i].q > 1) E.items[i].q--; else E.items.splice(i, 1); touch(); renderTicket(); refreshCard(d.less); } return; }
  if (d.letra){ setLetra(d.letra); touch(); renderTicket(); renderGrid(); return; }
  if (d.cli !== undefined){ cliPick(S.cli[d.cli]); return; }
  if (d.inc !== undefined){ const it = E.items[d.inc]; it.q = Math.min(99999, it.q + 1); touch(); renderTicket(); refreshCard(it.id); return; }
  if (d.dec !== undefined){ const it = E.items[d.dec]; if (it.q > 1){ it.q--; touch(); renderTicket(); refreshCard(it.id); } return; }
  if (d.rm !== undefined){ const id = E.items[d.rm].id; E.items.splice(d.rm, 1); touch(); renderTicket(); refreshCard(id); return; }
  if (d.ent){ E.entrega = d.ent; touch(); renderTicket(); return; }
  if (d.zona !== undefined){ const z = S.zonas[d.zona]; if (z){ E.envio_zona = z.nombre; E.envio = Number(z.precio) || 0; touch(); renderTicket(); } return; }
  /* hoja del pedido */
  if (d.vk){ E[d.vk] = d.vv; touch(); renderView(); return; }
  if (d.vadd !== undefined){ addPick(Number(d.vadd)); return; }
  if (d.act === 'vsuelto'){ E.items.push({ id:'suelto-' + Date.now().toString(36), vk:'', vl:'', n:S.addQ.slice(0, 240), b:'', k:'', a:'', u:'u', q:1, p:0, pf:true }); S.add = []; S.addQ = ''; touch(); renderView(); const n = $(`#ov [data-pr="${E.items.length - 1}"]`); if (n){ n.focus(); n.select(); } toast('Poné el precio'); return; }
  if (d.act === 'vprecio'){ delete E.items[d.i].pf; E.frz = false; touch(); renderView(); return; }
  if (d.act === 'confirmar'){ cfOpen(); return; }
  if (d.act === 'hoja'){ doHoja(t); return; }
  if (d.act === 'vguardar'){ t.disabled = true; try { await save(); toast('Guardado'); loadOrders(); } catch { toast('No se pudo guardar. Probá de nuevo.'); } renderView(); return; }
  if (d.act === 'vdescartar'){ try { const o = await mos('abrir', { numero:E.numero }); if (!o || o.error) throw 0; E = fromOrder(o); renderView(); toast('Quedó como estaba'); } catch { toast('No se pudo volver atrás. Probá de nuevo.'); } return; }
  if (d.act === 'vvolver'){ if (E.dirty && !sure(t, 'Hay cambios sin guardar. Tocá de nuevo para salir sin guardarlos')) return; closeView(); S.panel = S.tab; drawer(); loadOrders(); return; }
  if (d.act === 'veditar'){ if (S.prev && S.prev.dirty && S.prev.items.length && !S.prev.numero && !sure(t, 'Tenías un pedido sin guardar en el mostrador. Tocá de nuevo para reemplazarlo por este')) return;
    closeView(true); $('#tk').classList.add('open'); toast('Ahora podés agregar o cambiar productos'); return; }
  if (d.act === 'cerrar'){ $('#tk').classList.remove('open'); return; }
  if (d.act === 'nocli'){ E.cod_cliente = null; E.cli_letra = ''; E.cliente = ''; touch(); renderTicket(); const i = $(S.view ? '#vCliQ' : '#cliQ'); if (i) i.focus(); return; }
  if (d.act === 'nuevo'){ if (E.dirty && E.items.length && !sure(t, 'Hay cambios sin guardar. Tocá de nuevo para empezar otro')) return; setE(blank()); $('#q').focus(); return; }
  if (d.act === 'guardar'){ t.disabled = true; try { await save(); toast('Guardado: ' + E.numero); loadOrders(); } catch { toast('No se pudo guardar. Probá de nuevo.'); } renderTicket(); return; }
  if (d.act === 'copiar'){ navigator.clipboard.writeText(codesText()).then(() => toast('Lista copiada: pegala donde la necesites'), () => toast('No se pudo copiar')); return; }
  if (d.act === 'pdf'){ doPdf(t); return; }
  if (d.act === 'dep'){ depOpen(d.again); return; }
  if (d.estado && E.numero){ try { if (E.dirty) await save(); const o = await staff('estado', { numero: E.numero, estado: d.estado }); E.estado = o.estado; E.frz = o.estado === 'confirmado'; toast('Estado: ' + ESTADOS[o.estado]); renderTicket(); loadOrders(); } catch { toast('No se pudo cambiar el estado'); } return; }
  if (d.act === 'del' && E.numero){ if (!sure(t, `Tocá de nuevo para eliminar ${E.numero}`)) return;
    try { const r = await rpc('wp_staff_borrar', { p_token: ses.token, p_numero: E.numero }); if (!r || r.error) throw 0; toast('Pedido ' + E.numero + ' eliminado'); if (S.view){ closeView(); S.panel = S.tab; drawer(); } else setE(blank()); loadOrders(); } catch { toast('No se pudo eliminar. Probá de nuevo.'); } return; }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q'){ S.q = t.value.trim(); S.sub = ''; S.brand = ''; if (S.q) S.rubro = ''; renderGrid(); return; }
  if (t.id === 'cliQ'){ E.cliente = t.value; touch(); soft(); cliSearch(t.value); return; }
  if (t.id === 'vCliQ'){ E.cliente = t.value; touch(); softView(); cliSearch(t.value); return; }
  if (t.id === 'vAdd'){ addSearch(t.value); return; }
  if (t.dataset.li !== undefined){ E.items[t.dataset.li][t.dataset.lk] = t.value; touch(); softView(); return; }
  if (t.dataset.f){ E[t.dataset.f] = t.dataset.f === 'descuento' ? Math.min(100, Math.max(0, parseFloat(String(t.value).replace(',', '.')) || 0)) : t.dataset.f === 'envio' ? numIn(t.value) : t.value; touch(); soft(); if (S.view) softView(); }
});
document.addEventListener('change', e => { const t = e.target;
  if (t.dataset.pr !== undefined){ const it = E.items[t.dataset.pr], n = parsePrice(t.value); if (n > 0){ if (n !== r2(priceNow(it))){ it.p = n; it.pf = true; touch(); } } softRow(t.dataset.pr); return; }
  if (t.dataset.vsel){ const k = t.dataset.vsel; if (k === 'letra') setLetra(t.value); else E[k] = Number(t.value) || 0; touch(); renderView(); return; }
  if (t.dataset.cq !== undefined){ const p = BY.get(t.dataset.cq); if (p) setQty(p, 0, parseInt(t.value)); return; }
  if (t.dataset.q !== undefined){ const it = E.items[t.dataset.q], n = Math.min(99999, Math.max(1, parseInt(t.value) || 1)); if (S.view){ if (n !== it.q){ it.q = n; touch(); } softRow(t.dataset.q); return; } it.q = n; touch(); renderTicket(); refreshCard(it.id); } });
document.addEventListener('keydown', e => {
  const t = e.target, typing = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || $('#pd').open || S.view;
  if (e.key === '/' && !typing && !$('#app').hidden){ e.preventDefault(); $('#q').focus(); $('#q').select(); return; }
  if (t.dataset.cq !== undefined && e.key === 'Enter'){ e.preventDefault(); t.blur(); const q = $('#q'); q.focus(); q.select(); return; }
  if (t.id === 'q' && e.key === 'Enter'){ const p = S.list[0]; if (!S.q || !p) return; e.preventDefault(); if (p.v && p.v.length > 1) openPD(p.id); else { addItem(p, 0); focusQty(p.id); } return; }
  if (t.id === 'q' && e.key === 'Escape'){ t.value = ''; S.q = ''; renderGrid(); return; }
  if (t.id === 'vAdd'){
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && S.add.length){ e.preventDefault(); S.addOn = (S.addOn + (e.key === 'ArrowDown' ? 1 : -1) + S.add.length) % S.add.length; addRender(); }
    else if (e.key === 'Enter'){ e.preventDefault(); if (S.add.length) addPick(Math.max(0, S.addOn)); }
    else if (e.key === 'Escape'){ t.value = ''; addSearch(''); }
    return; }
  if (S.view && e.key === 'Enter' && t.tagName === 'INPUT' && t.id !== 'vCliQ'){ e.preventDefault(); t.blur(); return; }
  if (t.id === 'cliQ' || t.id === 'vCliQ'){
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){ if (!S.cli.length) return; e.preventDefault(); S.cliOn = (S.cliOn + (e.key === 'ArrowDown' ? 1 : -1) + S.cli.length) % S.cli.length; cliRender(); }
    else if (e.key === 'Enter' && S.cli.length){ e.preventDefault(); cliPick(S.cli[Math.max(0, S.cliOn)]); }
    else if (e.key === 'Escape'){ e.stopPropagation(); const u = cliUl(); if (u) u.hidden = true; }
    return; }
  if (e.key === 'Escape' && S.panel){ closeDrawer(); return; }
  if (e.key === 'Escape' && S.view && !$('#dep').open && !$('#cf').open && !$('#pd').open){ if (E.dirty){ toast('Hay cambios sin guardar'); return; } closeView(); S.panel = S.tab; drawer(); }
});
document.addEventListener('focusout', e => { if (e.target.id === 'vCliQ') setTimeout(() => { const u = $('#vCliRes'); if (u && document.activeElement !== $('#vCliQ')) u.hidden = true; }, 180);
  if (e.target.id === 'cliQ') setTimeout(() => { const u = $('#cliRes'); if (u && document.activeElement !== $('#cliQ')) u.hidden = true; }, 180); });
addEventListener('beforeunload', e => { if (E && E.dirty && E.items.length && !E.numero) ls.set('ce-mos-borrador', E); });

/* ---------- arranque ---------- */
async function enter(){
  let ini;
  try { ini = await mos('inicio'); } catch (e){ if (ses) { $('#in').hidden = false; $('#inErr').textContent = 'No se pudo cargar Mostrador. Recargá la página.'; } return; }
  S.user = ini.usuario; S.zonas = (ini.zonas || []).map(z => ({ nombre:z.nombre, precio:Number(z.precio) || 0 })); S.conds = (ini.condiciones || []).map(c => ({ letra:c.letra, tipo:c.tipo, pct:Number(c.pct) || 0, dias:c.dias }));
  $('#in').hidden = true; $('#app').hidden = false; $('#previa').hidden = !PREVIA;
  $('#who').textContent = S.user.nombre + ' · Salir';
  const draft = ls.get('ce-mos-borrador', null);
  E = draft && Array.isArray(draft.items) ? Object.assign(blank(), draft) : blank();
  if (!S.conds.some(c => c.letra === E.letra)) E.letra = LETRA_INI;
  renderTicket();
  if (!P.length){ $('#catN').textContent = 'Cargando el catálogo…'; await loadCatalog(); }
  renderRubros(); renderGrid(); renderTicket(); loadOrders();
  if (matchMedia('(pointer:fine)').matches) $('#q').focus();
  cliDesdeLink();
}
/* viene del CRM con ?cliente=<código>: deja ese cliente puesto, salvo que haya un pedido a medio armar */
let pendCli = null;
async function cliDesdeLink(){
  const cod = pendCli; pendCli = null; if (!cod) return;
  if (E.cod_cliente && String(E.cod_cliente) === cod) return;
  if (E.items.length || E.numero || E.cod_cliente){ toast('Hay un pedido a medio armar: terminalo o vacialo y después elegí el cliente ' + cod); return; }
  try { const r = await mos('clientes', { q: cod }), c = (r || []).find(x => String(x.cod) === cod);
    if (c) cliPick(c); else toast('No encontré el cliente ' + cod + ': buscalo a mano'); } catch { toast('No pude traer el cliente ' + cod + ': buscalo a mano'); }
}
setInterval(() => { if (ses && !document.hidden && !$('#app').hidden) loadOrders(); }, 60000);
(async () => {
  /* viene del Inicio con un pase de un solo uso: no vuelve a pedir el PIN */
  const m = location.hash.match(/pase=([a-f0-9]+)/i);
  const qc = new URLSearchParams(location.search).get('cliente');
  if (qc && /^\d{1,9}$/.test(qc)) pendCli = qc;
  if (m || pendCli) history.replaceState(null, '', location.pathname);
  if (m){
    try { const r = await rpc('sis_canjear', { p_pase: m[1] }); if (r && r.token){ ses = { token:r.token, nombre:r.usuario.nombre }; ls.set('ce-edel', ses); } } catch {} }
  if (ses) enter(); else showLogin();
})();
})();
