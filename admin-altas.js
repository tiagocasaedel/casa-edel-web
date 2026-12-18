/* Panel Casa Edel · pestaña "Nuevos": artículos nuevos de Alquimia para aprobar antes de que salgan en la web.
   Usa la sesión del panel (función web_altas_admin, solo administradores con verificación en dos pasos).
   Se apoya en lo que ya define admin.html: sb, DB, R, INGROUP, toast, esc, money, norm, thumb, fotoOf, index, fillSelects, applyFilters. */
(function () {
  'use strict';
  var view = document.querySelector('[data-view="altas"]'), tab = document.querySelector('[data-tab="altas"]');
  if (!view || !tab) return;
  var box = view.querySelector('#altasBox'), badge = tab.querySelector('.nb'), file = document.getElementById('altasFile');
  var D = { pendientes: [], resueltos: [] }, cargado = false, verResueltos = false, fotoCod = null;
  var REP = new Map();      // cod -> id del producto que reemplaza (elegido, todavía sin subir)
  var VD = new Set();       // cod con "Nuevos ingresos" tildado
  var NOM = new Map();      // cod -> nombre corregido sin subir
  var DEN = new Map();      // cod -> { g: id del agrupado, l: nombre de la opción } elegido a mano con el buscador
  var modo = 'rep';         // qué busca el buscador abierto: 'rep' (a cuál reemplaza) o 'den' (dentro de qué agrupado va)
  var abierto = null;       // cod con el buscador abierto
  var q = '';
  var S = { pendientes: [], resueltos: [] }, verSusp = false, okAltas = false;   // suspendidos/reactivados en Alquimia para decidir

  if (typeof DEMO !== 'undefined' && DEMO) { tab.hidden = true; return; }

  function rpc(accion, args) {
    return sb.rpc('web_altas_admin', { p_accion: accion, p_args: args || {} }).then(function (r) {
      if (r.error) throw new Error('No pude conectarme. Probá de nuevo.');
      var d = r.data || {};
      if (d.error === 'sin_permiso') throw new Error('Para esto hay que entrar al panel con el código del celular (verificación en dos pasos).');
      if (d.error) throw new Error(d.error);
      return d;
    });
  }

  function rpcD(accion, args) {
    return sb.rpc('web_altas_dentro', { p_accion: accion, p_args: args || {} }).then(function (r) {
      if (r.error) throw new Error('No pude conectarme. Probá de nuevo.');
      var d = r.data || {};
      if (d.error === 'sin_permiso') throw new Error('Para esto hay que entrar al panel con el código del celular (verificación en dos pasos).');
      if (d.error) throw new Error(d.error);
      return d;
    });
  }

  function rpcS(accion, args) {
    return sb.rpc('web_suspendidos_admin', { p_accion: accion, p_args: args || {} }).then(function (r) {
      if (r.error) throw new Error('No pude conectarme. Probá de nuevo.');
      var d = r.data || {};
      if (d.error === 'sin_permiso') throw new Error('Para esto hay que entrar al panel con el código del celular (verificación en dos pasos).');
      if (d.error) throw new Error(d.error);
      return d;
    });
  }

  /* ---------- a cuál reemplaza: candidatos y sugerencias ---------- */
  var STOP = { de: 1, con: 1, para: 1, la: 1, el: 1, y: 1, en: 1, por: 1, sin: 1 };
  function toks(s) { return norm(s).replace(/[^a-z0-9./]+/g, ' ').split(' ').filter(function (t) { return t && !STOP[t]; }); }
  function candidatos(cod) { return R.filter(function (r) { return !(r.variantes && r.variantes.length) && r.codigo_alquimia !== cod; }); }
  function estaEnWeb(r) { return r.visible || INGROUP.has(r.id); }
  function sugeridos(p) {
    var a = toks(p.nombre); if (!a.length) return [];
    return candidatos(p.codigo_alquimia).filter(estaEnWeb).map(function (r) {
      var b = toks(r.nombre), hit = a.filter(function (t) { return b.indexOf(t) > -1; }).length;
      var s = hit / Math.max(a.length, b.length);
      if (r.rubro === p.rubro) s += 0.1;
      return { r: r, s: s };
    }).filter(function (x) { return x.s >= 0.7; }).sort(function (x, y) { return y.s - x.s; }).slice(0, 4).map(function (x) { return x.r; });
  }
  function buscar(cod, texto) {
    var t = toks(texto); if (!t.length) return [];
    return candidatos(cod).map(function (r) {
      var hay = norm([r.nombre, r.marca, r.codigo, r.codigo_alquimia || ''].join(' '));
      return t.every(function (x) { return hay.indexOf(x) > -1; }) ? r : null;
    }).filter(Boolean).sort(function (x, y) { return (estaEnWeb(y) ? 1 : 0) - (estaEnWeb(x) ? 1 : 0); }).slice(0, 8);
  }
  function dondeEsta(r) {
    var g = INGROUP.get(r.id);
    return g ? 'Presentación de «' + g.nombre + '»' : r.visible ? 'En la web' : 'Oculto';
  }
  function opcion(r) {
    return '<button type="button" class="al-op" data-a="elegir" data-id="' + esc(r.id) + '">' + thumb(fotoOf(r)) +
      '<span><b>' + esc(r.marca || 'Sin marca') + '</b> ' + esc(r.nombre) + '<small>' + esc(r.codigo ? 'cód. ' + r.codigo + ' · ' : '') + esc(dondeEsta(r)) + ' · ' + money(r.precio) + '</small></span></button>';
  }
  function buscador(p, cod) {
    var lista = q.trim() ? buscar(cod, q) : (p ? sugeridos(p) : []);
    return '<div class="al-pick"><input class="field" type="search" data-q placeholder="Buscar por nombre, marca o código" autocomplete="off" value="' + esc(q) + '">' +
      '<div class="al-ops">' + (lista.length ? (q.trim() ? '' : '<p class="mini">Parecidos que ya están en la web:</p>') + lista.map(opcion).join('')
        : '<p class="mini">' + (q.trim() ? 'No encontré ninguno con eso.' : 'Escribí para buscar el producto viejo.') + '</p>') + '</div>' +
      '<button type="button" class="btn sm" data-a="cerrar">Cancelar</button></div>';
  }
  function reemplazoHtml(p) {
    var cod = p.codigo_alquimia, id = REP.get(cod), r = id && BYID.get(id);
    if (abierto === cod && modo === 'rep') return '<div class="al-rep"><p class="al-rt">¿A cuál reemplaza?</p>' + buscador(p, cod) + '</div>';
    if (r) {
      var g = INGROUP.get(r.id);
      return '<div class="al-rep on"><p class="al-rt">Reemplaza a</p><div class="al-sel">' + thumb(fotoOf(r)) + '<span><b>' + esc(r.marca || 'Sin marca') + '</b> ' + esc(r.nombre) + '</span>' +
        '<button type="button" class="btn sm" data-a="quitar">Quitar</button></div>' +
        '<p class="mini">' + (g ? 'Al subirlo ocupa el lugar de esa presentación dentro de «' + esc(g.nombre) + '».' : 'Al subirlo, ese deja de mostrarse en la web y este queda en su lugar.') + ' Se puede deshacer.</p></div>';
    }
    var n = sugeridos(p).length;
    return '<div class="al-rep"><button type="button" class="al-link" data-a="abrir">¿Reemplaza a uno que ya está en la web?' + (n ? ' <span class="al-hint">' + n + (n === 1 ? ' parecido' : ' parecidos') + '</span>' : '') + '</button></div>';
  }

  /* ---------- va dentro de un agrupado que ya existe (suma una opción: color, medida o presentación) ---------- */
  var UNI = { mm: 1, cm: 1, m: 1, mts: 1, w: 1, v: 1 };
  function grupos() { return R.filter(function (r) { return r.variantes && r.variantes.length && r.visible; }); }
  /* lo que el artículo tiene de más respecto del nombre del agrupado: eso es la opción ("Naranja", "32 mm") */
  function resto(p, g) {
    var gs = toks(g.nombre), out = [];
    String(p.nombre).split(/\s+/).forEach(function (w) {
      var tw = toks(w);
      if (!tw.length) { if (/^[-·\/]$/.test(w) && out.length) out.push(w); return; }   // el guion entre dos medidas se conserva
      if (tw.every(function (t) { return gs.indexOf(t) > -1; })) return;
      if (UNI[norm(w)] && !(out.length && /\d$/.test(out[out.length - 1]))) return;   // "mm" suelto no dice nada; "20 mm" sí
      out.push(w);
    });
    var l = out.join(' ').replace(/^[-·\/x\s]+|[-·\/\s]+$/g, '');
    /* agrupados con dos partes ("Rojo · Rollo x 100 m"): se completa la segunda con la que corresponde */
    var segs = g.variantes.map(function (v) { var i = String(v.l).indexOf(' · '); return i < 0 ? null : String(v.l).slice(i + 3); });
    if (l && segs.every(Boolean)) {
      var metro = p.unidad === 'm' || /(por|x)\s+metro/i.test(p.nombre);
      var seg = segs.find(function (x) { return metro ? /metro/i.test(x) : /rollo/i.test(x); }) || (metro ? null : segs[0]);
      l = l.replace(/\s*((por|x)\s+)?metros?\b.*$/i, '').replace(/\s*x?\s*\d+\s*(m|mts)$/i, '').replace(/\s*rollo.*$/i, '').trim();
      /* si todas las opciones terminan igual su primera parte ("Rojo mm", "Negro mm"), la nueva también */
      var prim = g.variantes.map(function (v) { return String(v.l).split(' · ')[0].split(' '); });
      var cola = prim[0].length > 1 ? prim[0][prim[0].length - 1] : '';
      if (l && cola && prim.every(function (x) { return x.length > 1 && x[x.length - 1] === cola; }) && l.split(' ').pop() !== cola) l += ' ' + cola;
      if (l && seg) l += ' · ' + seg;
    }
    return l.slice(0, 120);
  }
  function sugGrupo(p) {
    var a = toks(p.nombre), m = norm(p.marca || ''); if (a.length < 2) return null;
    var best = null;
    grupos().forEach(function (g) {
      if (m && norm(g.marca || '') !== m) return;
      var b = toks(g.nombre); if (b.length < 2 || b.length >= a.length) return;
      if (!b.every(function (t) { return a.indexOf(t) > -1; })) return;
      var l = resto(p, g); if (!l || l.split(' · ')[0].split(' ').length > 6) return;
      var s = b.length * 10 + (g.subrubro === p.subrubro ? 3 : 0) + (g.rubro === p.rubro ? 1 : 0);
      if (!best || s > best.s) best = { g: g, l: l, s: s };
    });
    return best;
  }
  function buscarG(texto) {
    var t = toks(texto); if (!t.length) return [];
    return grupos().filter(function (g) { var hay = norm([g.nombre, g.marca].join(' ')); return t.every(function (x) { return hay.indexOf(x) > -1; }); }).slice(0, 8);
  }
  function opcionG(g) {
    return '<button type="button" class="al-op" data-a="elegirg" data-id="' + esc(g.id) + '">' + thumb(fotoOf(g)) +
      '<span><b>' + esc(g.marca || 'Sin marca') + '</b> ' + esc(g.nombre) + '<small>' + g.variantes.length + ' opciones · ' + esc(g.variantes.slice(0, 4).map(function (v) { return v.l; }).join(', ')) + (g.variantes.length > 4 ? '…' : '') + '</small></span></button>';
  }
  /* en qué lugar entra la opción nueva: si las que hay están ordenadas (por medida o alfabéticas), en su lugar; si no, al final */
  function clave(l) {
    l = String(l); var pre = norm((l.match(/^[^0-9]*/) || [''])[0]), mm = l.match(/^\D*(\d+)\s+(\d+)\/(\d+)/), n;
    if (mm) n = +mm[1] + mm[2] / mm[3];
    else if ((mm = l.match(/^\D*(\d+)\/(2|4|8|16|32)(?!\d)/)) && mm[1] % 2) n = mm[1] / mm[2];
    else { mm = l.match(/\d+(?:[.,]\d+)?/); n = mm ? parseFloat(mm[0].replace(',', '.')) : 0; }
    return [pre, n, norm(l).replace(/\d+/g, function (d) { return ('000000' + d).slice(-6); })];
  }
  function cmp(a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1] || (a[2] < b[2] ? -1 : a[2] > b[2] ? 1 : 0); }
  function lugar(g, l) {
    var ks = g.variantes.map(function (v) { return clave(v.l); }), k = clave(l), i;
    /* opciones de dos partes ("Rojo mm · Rollo x 100 m"): va pegada a la otra presentación del mismo color o medida, en el orden que usa el agrupado */
    var pt = String(l).split(' · ');
    if (pt.length === 2) {
      var ls = g.variantes.map(function (v) { return String(v.l).split(' · '); }), idx = -1, antes = false;
      for (i = 0; i < ls.length; i++) if (ls[i].length === 2 && norm(ls[i][0]) === norm(pt[0])) idx = i;
      if (idx > -1) {
        for (i = 1; i < ls.length; i++) if (ls[i].length === 2 && ls[i - 1].length === 2 && ls[i][0] === ls[i - 1][0] && ls[i - 1][1] === pt[1] && ls[i][1] === ls[idx][1]) { antes = true; break; }
        return antes ? idx : idx + 1;
      }
    }
    for (i = 1; i < ks.length; i++) if (cmp(ks[i - 1], ks[i]) > 0) return ks.length;
    for (i = 0; i < ks.length; i++) if (cmp(k, ks[i]) < 0) return i;
    return ks.length;
  }
  function dentroDe(p) {
    var cod = p.codigo_alquimia, d = DEN.get(cod), g = d && BYID.get(d.g);
    if (g && g.variantes && g.variantes.length) return { g: g, l: d.l, sug: false };
    var s = sugGrupo(p); return s ? { g: s.g, l: s.l, sug: true } : null;
  }
  function dentroHtml(p) {
    var cod = p.codigo_alquimia;
    if (abierto === cod && modo === 'den') {
      var lista = q.trim() ? buscarG(q) : [];
      return '<div class="al-rep al-den"><p class="al-rt">¿Dentro de cuál va?</p><div class="al-pick"><input class="field" type="search" data-q placeholder="Buscar el agrupado por nombre o marca" autocomplete="off" value="' + esc(q) + '">' +
        '<div class="al-ops">' + (lista.length ? lista.map(opcionG).join('') : '<p class="mini">' + (q.trim() ? 'No encontré ningún agrupado con eso.' : 'Escribí para buscar el producto que ya tiene varias opciones.') + '</p>') + '</div>' +
        '<button type="button" class="btn sm" data-a="cerrar">Cancelar</button></div></div>';
    }
    var x = dentroDe(p);
    if (!x) return '<div class="al-rep"><button type="button" class="al-link" data-a="abrirg">¿Va dentro de un agrupado que ya existe?</button></div>';
    var n = x.g.variantes.length, pos = lugar(x.g, x.l), ant = pos > 0 ? x.g.variantes[pos - 1].l : null, sig = pos < n ? x.g.variantes[pos].l : null;
    return '<div class="al-rep on al-den"><p class="al-rt">' + (x.sug ? 'Sugerencia: va dentro de' : 'Va dentro de') + '</p>' +
      '<div class="al-sel">' + thumb(fotoOf(x.g)) + '<span><b>' + esc(x.g.marca || 'Sin marca') + '</b> ' + esc(x.g.nombre) + '<small class="al-gn">' + n + (n === 1 ? ' opción' : ' opciones') + ' hoy</small></span></div>' +
      '<label class="al-ol">Opción <input class="field al-opt" type="text" maxlength="120" value="' + esc(x.l) + '" data-g="' + esc(x.g.id) + '" aria-label="Nombre de la opción dentro del agrupado"></label>' +
      '<p class="mini">' + (ant && sig ? 'Queda entre «' + esc(ant) + '» y «' + esc(sig) + '».' : ant ? 'Queda al final, después de «' + esc(ant) + '».' : 'Queda primera, antes de «' + esc(sig) + '».') + ' El artículo no aparece suelto. Se puede deshacer.</p>' +
      '<div class="al-dacts"><button type="button" class="btn sm go" data-a="dentro">Agregar al agrupado</button><button type="button" class="btn sm" data-a="abrirg">Elegir otro agrupado</button>' +
      (x.sug ? '' : '<button type="button" class="btn sm" data-a="quitarg">Quitar</button>') + '</div></div>';
  }

  /* ---------- pintar ---------- */
  var SIN = '<div class="al-none"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m4 18 5-5 4 4 3-3 4 4"/></svg>Sin foto</div>';
  function tarjeta(p) {
    var cod = p.codigo_alquimia, f = p.foto, propia = p.foto_estado === 'propia', rep = REP.has(cod) && BYID.get(REP.get(cod)), den = !rep && R.length && dentroDe(p);
    return '<article class="al-card" data-cod="' + cod + '"><div class="al-ph">' + (f ? '<img src="' + esc(f) + '" alt="" loading="lazy">' : SIN) +
      '<span class="al-tag' + (f && !propia ? ' w' : '') + '">' + (f ? (propia ? 'Foto tuya' : 'Foto encontrada') : 'Sin foto') + '</span>' +
      '<button class="btn sm" type="button" data-a="foto">' + (f ? 'Cambiar foto' : 'Subir foto') + '</button></div>' +
      '<div class="al-bd"><textarea class="al-nm" rows="2" aria-label="Nombre en la web" spellcheck="false">' + esc(NOM.has(cod) ? NOM.get(cod) : p.nombre) + '</textarea>' +
      '<p class="mini"><b>' + esc(p.marca || 'Sin marca') + '</b> · cód. ' + esc(p.codigo) + ' · Alq. ' + cod + '<br>' + esc(p.rubro) + ' › ' + esc(p.subrubro) + '</p>' +
      '<p class="al-alq">' + esc(p.descripcion) + '</p>' +
      (p.origen === 'ml' ? '<p class="al-ml">Compra por Mercado Libre · sin marca en Alquimia</p>' : '') +
      '<p class="al-pr num">' + money(p.precio) + ' <small>' + (p.unidad === 'm' ? 'por metro' : 'c/u') + '</small></p>' +
      '<label class="chk"><input type="checkbox" class="al-vd"' + (VD.has(cod) ? ' checked' : '') + '> Mostrar en "Nuevos ingresos" de la portada</label>' +
      dentroHtml(p) + reemplazoHtml(p) +
      '<div class="al-acts"><button class="btn' + (den ? '' : ' go') + '" type="button" data-a="subir">' + (rep ? 'Subir y reemplazar' : den ? 'Subir suelto' : 'Subir a la web') + '</button><button class="btn" type="button" data-a="no_va">No va</button></div></div></article>';
  }
  function fila(p) {
    var cod = p.codigo_alquimia, up = p.estado === 'subido', id = REP.get(cod), r = id && BYID.get(id);
    var dn = up && /^dentro de /.test(p.reemplazo_nombre || '');   // se agregó como opción de un agrupado
    var h = '<div class="al-row" data-cod="' + cod + '">' + (p.foto ? '<img src="' + esc(p.foto) + '" alt="" loading="lazy">' : '<span class="al-x"></span>') +
      '<div class="al-rb"><div class="al-t">' + esc(p.marca) + ' ' + esc(p.nombre) + '</div><div class="al-s ' + (up ? 'up' : 'no') + '">' + (up ? 'En la web' : 'No va') + ' · Alq. ' + cod +
      (dn ? ' · ' + esc(p.reemplazo_nombre) : p.reemplazo_nombre ? ' · reemplazó a ' + esc(p.reemplazo_nombre) : '') + '</div></div><div class="al-rbtn">' +
      (up && !p.reemplazo_nombre && p.producto_id && abierto !== cod && !r ? '<button type="button" class="btn sm" data-a="abrir">Reemplaza a…</button>' : '') +
      '<button type="button" class="btn sm" data-a="' + (dn ? 'deshacerg' : 'deshacer') + '">Deshacer</button></div>';
    if (up && abierto === cod) h += '<div class="al-rep al-wide"><p class="al-rt">¿A cuál reemplaza?</p>' + buscador(p, cod) + '</div>';
    else if (up && r) h += '<div class="al-rep on al-wide"><p class="al-rt">Reemplaza a</p><div class="al-sel">' + thumb(fotoOf(r)) + '<span><b>' + esc(r.marca || 'Sin marca') + '</b> ' + esc(r.nombre) + '</span>' +
      '<button type="button" class="btn sm" data-a="quitar">Cancelar</button><button type="button" class="btn sm go" data-a="reemplazar">Reemplazar</button></div>' +
      '<p class="mini">' + (INGROUP.get(r.id) ? 'Ocupa el lugar de esa presentación dentro de «' + esc(INGROUP.get(r.id).nombre) + '».' : 'Ese deja de mostrarse en la web y este queda en su lugar.') + '</p></div>';
    return h + '</div>';
  }
  function contador() {
    var n = D.pendientes.length + S.pendientes.length; badge.textContent = n; badge.hidden = !n;
    tab.setAttribute('aria-label', n ? 'Nuevos, ' + n + ' para revisar' : 'Nuevos');
  }

  /* ---------- suspendidos y reactivados en Alquimia ---------- */
  function dondeS(p, antes) {
    var g = (p.grupos || []).filter(function (x) { return x.nombre; });
    var t = g.map(function (x) { return 'presentación «' + x.l + '» de «' + x.nombre + '»'; });
    if (antes ? p.era_visible : p.visible) t.unshift('producto suelto');
    return t.join(' y ');
  }
  var TXT = { sacado: 'Sacado de la web', queda: 'Se deja en la web aunque está suspendido', vuelve: 'Volvió a la web', no_vuelve: 'Queda fuera de la web aunque lo reactivaron' };
  function filaS(p) {
    var r = BYID.get(p.id), pend = p.estado === 'pendiente', sus = p.tipo === 'suspender', d = dondeS(p, !(pend && sus) && p.era_visible != null);
    var sub = pend
      ? (sus ? 'Suspendido en Alquimia · hoy se ve en la web' + (d ? ' como ' + d : '') : 'Lo reactivaron en Alquimia · estaba' + (d ? ' como ' + d : ' en la web'))
      : TXT[p.estado] + (d && (p.estado === 'sacado' || p.estado === 'no_vuelve') ? ' · era ' + d : '');
    return '<div class="al-row" data-sid="' + esc(p.id) + '">' + (r ? thumb(fotoOf(r)) : '<span class="al-x"></span>') +
      '<div class="al-rb"><div class="al-t">' + esc(((p.marca || '') + ' ' + p.nombre).trim()) + '</div>' +
      '<div class="al-s ' + (pend ? 'sus' : p.estado === 'sacado' || p.estado === 'no_vuelve' ? 'no' : 'up') + '">' + esc(sub) + ' · Alq. ' + esc(p.codigo_alquimia) + '</div></div><div class="al-rbtn">' +
      (pend ? (sus ? '<button type="button" class="btn sm go" data-s="sacar">Sacar de la web</button><button type="button" class="btn sm" data-s="dejar">Dejarlo</button>'
                   : '<button type="button" class="btn sm go" data-s="volver">Volver a la web</button><button type="button" class="btn sm" data-s="no_volver">Dejarlo afuera</button>')
            : '<button type="button" class="btn sm" data-s="deshacer">Deshacer</button>') + '</div></div>';
  }
  function suspHtml() {
    var n = S.pendientes.length;
    if (!n && !S.resueltos.length) return '';
    var h = '<div class="al-head al-sus" id="suspendidos"><h2>Suspendidos en Alquimia</h2><span class="al-count' + (n ? '' : ' ok') + '">' + (n ? n + ' para decidir' : 'Al día') + '</span></div>' +
      '<p class="hint">Lo que se suspende en Alquimia sigue en la web hasta que decidas acá. Si después lo reactivan, también te pregunto antes de volver a mostrarlo.</p>';
    if (n) h += '<div class="al-done">' + S.pendientes.map(filaS).join('') + '</div>';
    if (S.resueltos.length) h += '<div class="al-sec"><b>Ya decididos (' + S.resueltos.length + ')</b> <button type="button" class="al-link" data-s="verS">' + (verSusp ? 'ocultar' : 'ver') + '</button></div>' +
      (verSusp ? '<div class="al-done">' + S.resueltos.map(filaS).join('') + '</div>' : '');
    return h;
  }
  function recargarS() {
    return rpcS('listar').then(function (r) { S = r; if (okAltas) repintar(); else contador(); }).catch(function () { contador(); });
  }

  function pintar() {
    contador();
    var n = D.pendientes.length, sh = suspHtml(), arriba = S.pendientes.length > 0;
    var h = (arriba ? sh + '<div class="al-gap"></div>' : '') + '<div class="al-head"><h2>Productos nuevos</h2><span class="al-count' + (n ? '' : ' ok') + '">' + (n ? n + ' para revisar' : 'Al día') + '</span></div>' +
      '<p class="hint">Artículos nuevos de Alquimia. Nada sale en la web hasta que lo subís desde acá.</p>';
    h += n ? '<div class="al-grid">' + D.pendientes.map(tarjeta).join('') + '</div>'
      : '<div class="al-empty"><b>No hay nada para revisar</b><span class="mini">Cuando entren artículos nuevos en Alquimia van a aparecer acá.</span></div>';
    if (D.resueltos.length) h += '<div class="al-sec"><b>Ya resueltos (' + D.resueltos.length + ')</b> <button type="button" class="al-link" data-a="ver">' + (verResueltos ? 'ocultar' : 'ver') + '</button></div>' +
      (verResueltos ? '<div class="al-done">' + D.resueltos.map(fila).join('') + '</div>' : '');
    if (!arriba && sh) h += '<div class="al-gap"></div>' + sh;
    box.innerHTML = h;
    var i = box.querySelector('[data-q]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  }
  function guardarEdicion() {
    box.querySelectorAll('.al-card').forEach(function (c) {
      var cod = Number(c.dataset.cod), nm = c.querySelector('.al-nm'), vd = c.querySelector('.al-vd');
      if (nm) NOM.set(cod, nm.value); if (vd) { if (vd.checked) VD.add(cod); else VD.delete(cod); }
      var op = c.querySelector('.al-opt'); if (op && op.value !== op.defaultValue) DEN.set(cod, { g: op.dataset.g, l: op.value });
    });
  }
  function repintar() { guardarEdicion(); pintar(); }
  function recargar() {
    return rpc('listar').then(function (r) { D = r; cargado = true; okAltas = true; pintar(); })
      .catch(function (x) { cargado = true; okAltas = false; contador(); box.innerHTML = '<div class="al-empty"><b>No se pudo cargar</b><span class="mini">' + esc(x.message) + '</span><button type="button" class="btn sm" data-a="reintentar">Reintentar</button></div>'; });
  }
  /* la pestaña Productos tiene que ver lo que se subió, ocultó o volvió */
  function refrescarProductos() {
    return DB.all().then(function (rows) { R = rows; index(); fillSelects(); applyFilters(); }).catch(function () {});
  }

  /* ---------- acciones ---------- */
  box.addEventListener('input', function (e) {
    if (!e.target.matches('[data-q]')) return;
    q = e.target.value;
    var ops = e.target.parentNode.querySelector('.al-ops'), cod = Number(e.target.closest('[data-cod]').dataset.cod);
    var p = D.pendientes.concat(D.resueltos).find(function (x) { return x.codigo_alquimia === cod; });
    if (modo === 'den') { var lg = q.trim() ? buscarG(q) : [];
      ops.innerHTML = lg.length ? lg.map(opcionG).join('') : '<p class="mini">' + (q.trim() ? 'No encontré ningún agrupado con eso.' : 'Escribí para buscar el producto que ya tiene varias opciones.') + '</p>'; return; }
    var lista = q.trim() ? buscar(cod, q) : (p ? sugeridos(p) : []);
    ops.innerHTML = lista.length ? lista.map(opcion).join('') : '<p class="mini">' + (q.trim() ? 'No encontré ninguno con eso.' : 'Escribí para buscar el producto viejo.') + '</p>';
  });
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return;
    var a = b.dataset.a;
    if (a === 'ver') { verResueltos = !verResueltos; repintar(); return; }
    if (a === 'reintentar') { box.innerHTML = '<div class="al-spin"></div>'; recargar(); return; }
    var card = b.closest('[data-cod]'), cod = Number(card.dataset.cod);
    if (a === 'abrir') { abierto = cod; modo = 'rep'; q = ''; repintar(); return; }
    if (a === 'abrirg') { abierto = cod; modo = 'den'; q = ''; repintar(); return; }
    if (a === 'elegirg') {
      var pg = D.pendientes.find(function (x) { return x.codigo_alquimia === cod; }), gg = BYID.get(b.dataset.id);
      if (pg && gg) { DEN.set(cod, { g: gg.id, l: resto(pg, gg) }); REP.delete(cod); }
      abierto = null; q = ''; repintar(); return;
    }
    if (a === 'quitarg') { DEN.delete(cod); repintar(); return; }
    if (a === 'dentro' || a === 'deshacerg') {
      var dargs = { cod: cod }, inp = card.querySelector('.al-opt'), gsel = inp && BYID.get(inp.dataset.g);
      if (a === 'dentro') {
        if (!gsel) return;
        dargs.grupo = gsel.id; dargs.opcion = inp.value.trim();
        if (!dargs.opcion) { toast('Escribí cómo se llama la opción (por ejemplo el color o la medida)', true); inp.focus(); return; }
        dargs.pos = lugar(gsel, dargs.opcion); dargs.nombre = card.querySelector('.al-nm').value.trim(); dargs.vidriera = card.querySelector('.al-vd').checked;
      }
      card.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
      rpcD(a === 'dentro' ? 'agregar' : 'deshacer', dargs).then(function (r) {
        DEN.delete(cod); REP.delete(cod); NOM.delete(cod); VD.delete(cod);
        toast(a === 'dentro' ? 'Listo: quedó dentro de «' + r.grupo_nombre + '» como opción ' + r.opcion : 'Se sacó la opción del agrupado y volvió a la lista para revisar');
        if (a === 'dentro') verResueltos = true;   // ahí queda el "Deshacer"
        guardarEdicion();
        return Promise.all([recargar(), refrescarProductos()]).then(pintar);
      }).catch(function (x) { toast(x.message, true); card.querySelectorAll('button').forEach(function (y) { y.disabled = false; }); });
      return;
    }
    if (a === 'cerrar') { abierto = null; q = ''; repintar(); return; }
    if (a === 'elegir') { REP.set(cod, b.dataset.id); DEN.delete(cod); abierto = null; q = ''; repintar(); return; }
    if (a === 'quitar') { REP.delete(cod); repintar(); return; }
    if (a === 'foto') { fotoCod = cod; file.value = ''; file.click(); return; }

    var args = { cod: cod }, rep = REP.get(cod), viejo = rep && BYID.get(rep);
    if (a === 'subir') {
      args.nombre = card.querySelector('.al-nm').value.trim(); args.vidriera = card.querySelector('.al-vd').checked;
      if (viejo) args.reemplaza = rep;
    }
    if (a === 'reemplazar') { if (!viejo) return; args.reemplaza = rep; }
    card.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
    rpc(a, args).then(function (r) {
      REP.delete(cod); NOM.delete(cod); VD.delete(cod);
      var msg = a === 'deshacer' ? 'Volvió a la lista para revisar'
        : a === 'no_va' ? 'Marcado como No va'
        : r.aviso ? r.aviso
        : r.reemplazo ? 'Listo: reemplazó a ' + (r.reemplazo.marca ? r.reemplazo.marca + ' ' : '') + r.reemplazo.nombre
        : args.vidriera ? 'Subido a la web y a Nuevos ingresos' : 'Subido a la web';
      toast(msg);
      if (a === 'subir' || a === 'no_va') verResueltos = true;   // ahí queda el "Deshacer"
      guardarEdicion();
      return Promise.all([recargar(), a === 'no_va' ? null : refrescarProductos()]).then(function () { if (a !== 'no_va') pintar(); });
    }).catch(function (x) { toast(x.message, true); card.querySelectorAll('button').forEach(function (y) { y.disabled = false; }); });
  });

  /* suspendidos: sacar / dejar / volver / dejar afuera / deshacer */
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-s]'); if (!b) return;
    var a = b.dataset.s;
    if (a === 'verS') { verSusp = !verSusp; repintar(); return; }
    var row = b.closest('[data-sid]'), id = row.dataset.sid;
    row.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
    rpcS(a, { id: id }).then(function () {
      toast(a === 'sacar' ? 'Sacado de la web' : a === 'dejar' ? 'Se deja en la web' : a === 'volver' ? 'Volvió a la web' : a === 'no_volver' ? 'Queda fuera de la web' : 'Volvió a la lista para decidir');
      if (a !== 'deshacer') verSusp = true;   // ahí queda el "Deshacer"
      return Promise.all([recargarS(), refrescarProductos()]).then(function () { if (okAltas) repintar(); });
    }).catch(function (x) { toast(x.message, true); row.querySelectorAll('button').forEach(function (y) { y.disabled = false; }); });
  });

  /* cambiar foto: se achica a 600x600 con fondo blanco y se sube con la sesión del panel */
  file.addEventListener('change', function () {
    var f = file.files && file.files[0], cod = fotoCod; if (!f || !cod) return;
    toast('Subiendo la foto…');
    var url = URL.createObjectURL(f), img = new Image();
    img.onload = function () {
      var c = document.createElement('canvas'); c.width = c.height = 600; var g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, 600, 600);
      var s = Math.min(560 / img.naturalWidth, 560 / img.naturalHeight), w = img.naturalWidth * s, h = img.naturalHeight * s;
      g.imageSmoothingQuality = 'high'; g.drawImage(img, (600 - w) / 2, (600 - h) / 2, w, h); URL.revokeObjectURL(url);
      c.toBlob(function (blob) {
        DB.upload(blob, 'alta-' + cod).then(function (u) { return rpc('foto', { cod: cod, url: u }); })
          .then(function () { toast('Foto cambiada'); guardarEdicion(); return recargar(); })
          .catch(function (x) { toast(x.message || 'No se pudo subir la foto', true); });
      }, 'image/jpeg', 0.9);
    };
    img.onerror = function () { toast('No pude leer esa imagen', true); };
    img.src = url;
  });

  /* ---------- arranque: cuando el panel ya dejó entrar ---------- */
  tab.addEventListener('click', function () { if (!cargado) box.innerHTML = '<div class="al-spin"></div>'; recargar().then(recargarS); });
  var appEl = document.getElementById('app'), listo = false;
  function alEntrar() {
    if (listo || appEl.hidden) return; listo = true;
    recargar().then(function () {
      recargarS().then(function () {
        if (location.hash === '#suspendidos') { var el = document.getElementById('suspendidos'); if (el) el.scrollIntoView(); }
      });
      /* las sugerencias de reemplazo necesitan el catálogo, que el panel termina de leer un poco después */
      var t = 0, iv = setInterval(function () { if (R.length || ++t > 60) { clearInterval(iv); if (R.length && abierto == null) repintar(); } }, 500);
    });
    if (/^#(nuevos|altas|suspendidos)$/.test(location.hash)) tab.click();
  }
  new MutationObserver(alEntrar).observe(appEl, { attributes: true, attributeFilter: ['hidden'] });
  alEntrar();
})();
