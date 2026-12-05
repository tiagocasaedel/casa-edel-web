/* Casa Edel · estilo 4: movimiento. Todo es opcional: sin este archivo la página funciona igual. */
(function(){
  'use strict';
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var root = document.documentElement;
  var $ = function(s, c){ return (c || document).querySelector(s); };
  var $$ = function(s, c){ return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- desplazamiento suave (solo con mouse) ---------- */
  var lenis = null;
  if (!REDUCE && FINE && window.Lenis){
    $$('dialog,.qpanel,.mega,.back,.menu,[data-scroll]').forEach(function(el){ el.setAttribute('data-lenis-prevent', ''); });
    lenis = new window.Lenis({ lerp: .11, wheelMultiplier: 1, smoothWheel: true, anchors: false });
    var raf = function(t){ lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    /* con una ventana abierta, la página de atrás no se mueve */
    var sync = function(){ if (document.querySelector('dialog[open]')) lenis.stop(); else lenis.start(); };
    new MutationObserver(sync).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['open'] });
    window.__lenis = lenis;
  }

  /* ---------- barra de avance ---------- */
  if (!REDUCE){
    var bar = document.createElement('div'); bar.className = 'prog4'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
    var tick = 0;
    var setP = function(){ tick = 0; var h = root.scrollHeight - innerHeight; bar.style.setProperty('--p', h > 0 ? Math.min(1, scrollY / h).toFixed(4) : 0); };
    addEventListener('scroll', function(){ if (!tick) tick = requestAnimationFrame(setP); }, { passive: true });
  }

  /* ---------- aparecer al bajar ---------- */
  (function(){
    var groups = ['.jobs .job', '.places .place', '.fgrid > *', '.arm-in', '.ways > div'];
    var els = [];
    groups.forEach(function(g){ $$(g).forEach(function(el, i){ el.classList.add('rv4'); el.style.setProperty('--rv', i % 6); els.push(el); }); });
    if (REDUCE || !('IntersectionObserver' in window)){ els.forEach(function(e){ e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function(e){ io.observe(e); });
    /* las categorías se dibujan después de cargar el catálogo */
    var rub = $('#rubros');
    if (rub) new MutationObserver(function(){ $$('.rubro:not(.rv4)', rub).forEach(function(el, i){ el.classList.add('rv4'); el.style.setProperty('--rv', i % 6); io.observe(el); }); }).observe(rub, { childList: true });
  })();

  /* ---------- la ola bajo las marcas: el borde del azul ondula y se desplaza con el scroll ---------- */
  (function(){
    var rib = $('.ribbon'); if (!rib) return;
    root.classList.add('wv');
    var w = document.createElement('div'); w.className = 'wv4'; w.setAttribute('aria-hidden', 'true');
    w.innerHTML = '<svg viewBox="0 0 1440 200" preserveAspectRatio="none"><path class="wv-f"/></svg>';
    rib.parentNode.insertBefore(w, rib.nextSibling);
    var pf = $('.wv-f', w), vis = true, loop = 0, ph = scrollY * .0032, t0 = performance.now();
    var shape = function(p, drift){
      var d = '', N = 72;
      for (var i = 0; i <= N; i++){
        var x = i / N * 1440, u = i / N * Math.PI * 2;
        /* dos ondas largas que se cruzan despacio: el borde cambia de forma sin saltos */
        var y = 104 + 44 * Math.sin(u * 1.05 + p + drift) + 24 * Math.sin(u * 2.05 - p * 1.35 + 1.2 + drift * .6);
        d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(2);
      }
      pf.setAttribute('d', d + 'L1440 -2L0 -2Z');
    };
    shape(ph, 0);
    if (REDUCE) return;
    /* la ola sigue al scroll con retraso (se acomoda sola, como agua) y además respira muy despacio */
    var frame = function(now){
      ph += (scrollY * .0032 - ph) * .045;
      shape(ph, (now - t0) * .00022);
      loop = vis ? requestAnimationFrame(frame) : 0;
    };
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ vis = es[0].isIntersecting; if (vis && !loop) loop = requestAnimationFrame(frame); }, { rootMargin: '200px 0px' }).observe(w);
    else loop = requestAnimationFrame(frame);
  })();

  /* ================= LABORATORIO: ideas en prueba (solo en prueba.html, hasta aprobar) ================= */
  var LAB = /prueba\.html/.test(location.pathname);
  if (LAB) root.classList.add('lab');

  /* ---------- más olas en los cambios de color ---------- */
  if (LAB) (function(){
    var cs = getComputedStyle(root), NIGHT = cs.getPropertyValue('--night').trim() || '#060918', GROUND = cs.getPropertyValue('--ground').trim() || '#f4f3ef', RED = cs.getPropertyValue('--accent').trim() || '#d8322a';
    var cp = $('#como-pedir'), tick = $('.tick.t-red'), list = [];
    var add = function(ref, before, bg, fill, seed){
      if (!ref) return;
      var w = document.createElement('div'); w.className = 'wv5'; w.setAttribute('aria-hidden', 'true'); w.style.background = bg;
      w.innerHTML = '<svg viewBox="0 0 1440 200" preserveAspectRatio="none"><path fill="' + fill + '"/></svg>';
      ref.parentNode.insertBefore(w, before ? ref : ref.nextSibling);
      list.push({ el: w, p: $('path', w), seed: seed, vis: false });
    };
    add(cp, true, GROUND, NIGHT, 1.7);       /* la página clara baja al azul de "Cómo pedir" */
    add(cp, false, NIGHT, GROUND, 4.1);      /* y vuelve a la parte clara */
    add(tick, true, GROUND, RED, 2.9);       /* la cinta roja también llega ondulada */
    if (!list.length) return;
    var shape = function(o, ph, drift){
      var d = '', N = 64;
      for (var i = 0; i <= N; i++){
        var x = i / N * 1440, u = i / N * Math.PI * 2;
        var y = 100 + 46 * Math.sin(u * 1.05 + ph + o.seed + drift) + 26 * Math.sin(u * 2.1 - ph * 1.35 + o.seed * 2 + drift * .6);
        d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(2);
      }
      o.p.setAttribute('d', d + 'L1440 202L0 202Z');
    };
    var ph = scrollY * .0032, t0 = performance.now(), loop = 0;
    list.forEach(function(o){ shape(o, ph, 0); });
    if (REDUCE) return;
    var frame = function(now){
      ph += (scrollY * .0032 - ph) * .045;
      var any = false;
      list.forEach(function(o){ if (o.vis){ any = true; shape(o, ph, (now - t0) * .00022); } });
      loop = any ? requestAnimationFrame(frame) : 0;
    };
    if ('IntersectionObserver' in window){
      var io = new IntersectionObserver(function(es){
        es.forEach(function(e){ list.forEach(function(o){ if (o.el === e.target) o.vis = e.isIntersecting; }); });
        if (!loop && list.some(function(o){ return o.vis; })) loop = requestAnimationFrame(frame);
      }, { rootMargin: '200px 0px' });
      list.forEach(function(o){ io.observe(o.el); });
    }
  })();

  /* ---------- categorías: un dibujo de línea por rubro, que se mueve al pasar o al aparecer ---------- */
  if (LAB) (function(){
    var rub = $('#rubros'); if (!rub) return;
    var IC = {
      'Cables': '<circle class="rb-l" cx="52" cy="56" r="30"/><circle class="rb-s" cx="52" cy="56" r="21"/><circle class="rb-s" cx="52" cy="56" r="12"/><path class="rb-al q-draw" pathLength="1" d="M82 56c0 22 26 14 26 34"/><circle class="rb-v" cx="108" cy="92" r="3"/>',
      'Llaves de Luz y Tomas': '<rect class="rb-l" x="30" y="12" width="60" height="96" rx="9"/><rect class="rb-s" x="42" y="24" width="36" height="42" rx="5"/><rect class="rb-a q-flip" x="46" y="28" width="28" height="20" rx="3"/><path class="rb-l" d="M52 82l4 8M68 82l-4 8M60 92v8"/>',
      'Iluminación': '<path class="rb-l" d="M60 26a26 26 0 0 0-15 47c4 3 5 8 5 12h20c0-4 1-9 5-12a26 26 0 0 0-15-47z"/><path class="q-glow" d="M60 32a20 20 0 0 0-11 36c3 2 5 6 6 11h10c1-5 3-9 6-11a20 20 0 0 0-11-36z"/><path class="rb-l" d="M50 92h20M53 100h14"/><path class="rb-vl q-ray" d="M60 6v9"/><path class="rb-vl q-ray b" d="M22 24l7 6M98 24l-7 6"/><path class="rb-vl q-ray c" d="M10 54h9M101 54h9"/>',
      'Protecciones y Maniobra': '<rect class="rb-l" x="36" y="10" width="48" height="100" rx="7"/><circle class="rb-s" cx="60" cy="22" r="4"/><circle class="rb-s" cx="60" cy="98" r="4"/><rect class="rb-s" x="47" y="38" width="26" height="46" rx="4"/><rect class="q-ind" x="54" y="31" width="12" height="4" rx="2"/><rect class="rb-l q-lev" fill="#fff" x="51" y="42" width="18" height="22" rx="3"/>',
      'Caños y Canalización': '<path class="rb-l" d="M14 34h46a26 26 0 0 1 26 26v46M14 54h46a6 6 0 0 1 6 6v46"/><path class="rb-s" d="M14 30v28M62 106h28"/><path class="rb-al q-flow" d="M16 44h44a16 16 0 0 1 16 16v44"/>',
      'Cajas y Gabinetes': '<rect class="rb-l" x="24" y="20" width="72" height="80" rx="6"/><path class="rb-s" d="M36 44h48M36 60h48M36 76h30"/><circle class="rb-v" cx="80" cy="80" r="3"/><rect class="rb-l q-door" fill="#0a0f2c" x="24" y="20" width="72" height="80" rx="6"/><circle class="rb-a" cx="33" cy="60" r="2.6"/>',
      'Bornes y Terminales': '<rect class="rb-l" x="16" y="38" width="88" height="44" rx="6"/><path class="rb-s" d="M45 38v44M75 38v44"/><g class="q-spin"><circle class="rb-l" cx="30" cy="60" r="9"/><path class="rb-al" d="M24 60h12"/></g><g class="q-spin"><circle class="rb-l" cx="60" cy="60" r="9"/><path class="rb-al" d="M54 60h12"/></g><g class="q-spin"><circle class="rb-l" cx="90" cy="60" r="9"/><path class="rb-al" d="M84 60h12"/></g><path class="rb-s" d="M30 82v22M60 82v22M90 82v22"/>',
      'Fichas y Prolongadores': '<rect class="rb-l" x="74" y="30" width="34" height="60" rx="8"/><path class="rb-s" d="M84 50v6M84 66v6M96 58v6"/><g class="q-plug"><path class="rb-l" d="M26 42h30a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8H26z"/><path class="rb-al" d="M64 52h12M64 68h12"/><path class="rb-l" d="M26 60H6"/></g>',
      'Herramientas y Ferretería': '<g class="q-turn"><rect class="rb-a" x="48" y="8" width="24" height="38" rx="10"/><path class="rb-l" d="M56 46h8v40h-8z"/><path class="rb-l" d="M56 86h8l-2 14h-4z"/></g><path class="rb-s" d="M24 108h72"/>',
      'Energía y Puesta a Tierra': '<path class="rb-l" d="M60 14v44"/><path class="rb-l" d="M30 58h60M40 72h40M50 86h20"/><path class="rb-v q-bolt" d="M88 10 74 34h10l-6 20 18-28H86z"/>',
      'Tecnología y Seguridad': '<rect class="rb-l" x="28" y="58" width="52" height="30" rx="7"/><circle class="rb-l" cx="46" cy="73" r="7"/><circle class="rb-a" cx="46" cy="73" r="2.6"/><path class="rb-l" d="M80 68l14-6v22l-14-6M54 88v16M40 104h28"/><path class="rb-vl q-wave" d="M52 42a12 12 0 0 1 16 0"/><path class="rb-vl q-wave b" d="M44 32a24 24 0 0 1 32 0"/><path class="rb-vl q-wave c" d="M36 22a36 36 0 0 1 48 0"/>',
      'Climatización y Hogar': '<circle class="rb-s" cx="60" cy="56" r="42"/><g class="q-spin fast"><path class="rb-l" d="M60 56c-4-16 4-30 16-32 4 12-2 26-16 32zM60 56c16 4 24 18 20 30-12 0-22-12-20-30zM60 56c-12 12-28 12-36 2 8-10 24-12 36-2z"/></g><circle class="rb-a" cx="60" cy="56" r="5"/><path class="rb-l" d="M60 98v12M44 110h32"/>'
    };
    var io = ('IntersectionObserver' in window && !REDUCE) ? new IntersectionObserver(function(es){
      es.forEach(function(e){ if (!e.isIntersecting) return; var el = e.target; io.unobserve(el);
        /* al aparecer, cada dibujo hace su gesto una vez, en cadena */
        setTimeout(function(){ el.classList.add('play'); setTimeout(function(){ el.classList.remove('play'); }, 2400); }, (el._k || 0) * 140); });
    }, { threshold: .4 }) : null;
    var paint = function(){
      $$('.rubro', rub).forEach(function(b, k){
        var t = $('.tile', b), svg = IC[b.getAttribute('data-rubro')];
        if (!t || !svg || $('.rb-ic', t)) return;
        t.insertAdjacentHTML('beforeend', '<svg class="rb-ic" viewBox="0 0 120 120" aria-hidden="true">' + svg + '</svg>');
        b._k = k % 6; if (io) io.observe(b);
      });
    };
    new MutationObserver(paint).observe(rub, { childList: true });
    paint();
  })();

  /* ---------- al agregar, la foto del artículo vuela hasta el botón de Pedido ---------- */
  if (LAB && !REDUCE) document.addEventListener('click', function(e){
    var btn = e.target.closest && e.target.closest('.card [data-add]'); if (!btn) return;
    var card = btn.closest('.card'), ph = card && (card.querySelector('.tile .ph.on') || card.querySelector('.tile .ph')), cart = $('#openCart');
    if (!ph || !cart) return;
    var a = ph.getBoundingClientRect(), b = cart.getBoundingClientRect(); if (!a.width || !b.width) return;
    var f = document.createElement('div'); f.className = 'fly4';
    var cs = getComputedStyle(ph);
    f.style.width = a.width + 'px'; f.style.height = a.height + 'px';
    f.style.backgroundImage = cs.backgroundImage; f.style.backgroundSize = cs.backgroundSize; f.style.backgroundPosition = cs.backgroundPosition;
    document.body.appendChild(f);
    var dx = b.left + b.width / 2 - a.width / 2, dy = b.top + b.height / 2 - a.height / 2, k = Math.max(.08, 26 / a.width);
    /* sube en arco: primero se despega hacia arriba y recién después encara al botón */
    var an = f.animate([
      { transform: 'translate(' + a.left + 'px,' + a.top + 'px) scale(1)', opacity: 1 },
      { transform: 'translate(' + (a.left + (dx - a.left) * .35) + 'px,' + (a.top - 70) + 'px) scale(.72)', opacity: 1, offset: .35 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')', opacity: .25 }
    ], { duration: 720, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
    an.onfinish = function(){ f.remove(); cart.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 360, easing: 'cubic-bezier(.3,1.6,.5,1)' }); };
  }, true);

  /* ---------- cómo pedir: un dibujo en movimiento por paso ---------- */
  (function(){
    var ts = $$('#como-pedir .steps .t'); if (ts.length < 3) return;
    var open = '<svg class="st-ic" viewBox="0 0 120 120" aria-hidden="true">';
    var ic = [
      /* la lista del pedido */
      '<rect class="st-l" x="30" y="14" width="60" height="92" rx="8"/><path class="st-s" d="M42 28h36"/>' +
      [0, 1, 2].map(function(k){ var y = 46 + k * 18, r = ' r' + (k + 1);
        return '<rect class="st-s" x="40" y="' + (y - 6) + '" width="12" height="12" rx="3"/>' +
          '<path class="st-al k-chk' + r + '" pathLength="1" d="M43 ' + y + 'l2.6 2.8 4.6-5.4"/>' +
          '<path class="st-l k-row' + r + '" pathLength="1" d="M58 ' + y + 'h' + (22 - k * 5) + '"/>'; }).join('') +
      '<g class="k-plus"><circle class="st-a" cx="90" cy="16" r="13"/><path d="M90 10v12M84 16h12" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>',
      /* el teléfono con el mensaje */
      '<rect class="st-l" x="34" y="8" width="52" height="104" rx="10"/><path class="st-s" d="M54 16h12"/>' +
      '<g class="k-b1"><rect class="st-a" x="48" y="34" width="32" height="20" rx="7"/><path d="M54 41h20M54 47h12" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path class="st-l k-tk" pathLength="1" d="M66 60l2.4 2.6 4.4-5M71 60l2.4 2.6 4.4-5"/></g>' +
      '<g class="k-b2"><rect class="st-l" x="40" y="72" width="30" height="18" rx="7"/><circle class="st-v k-dot" cx="49" cy="81" r="1.9"/><circle class="st-v k-dot d2" cx="55" cy="81" r="1.9"/><circle class="st-v k-dot d3" cx="61" cy="81" r="1.9"/></g>',
      /* la camioneta con el pedido */
      '<path class="st-s k-wind" d="M2 44h30"/><path class="st-s k-wind w2" d="M8 62h22"/>' +
      '<g class="k-van"><path class="st-l" d="M30 38h44v44H30z"/><path class="st-l" d="M74 50h16l14 14v18H74z"/><path class="st-s" d="M80 56h8l8 8H80z"/>' +
      '<rect class="st-a" x="42" y="50" width="20" height="18" rx="2"/><path d="M52 50v18M42 58h20" fill="none" stroke="#fff" stroke-width="1.3"/></g>' +
      '<g><circle class="st-l" cx="46" cy="86" r="8" fill="#060918"/><path class="st-s k-wh" d="M46 80v12M40 86h12"/></g>' +
      '<g><circle class="st-l" cx="90" cy="86" r="8" fill="#060918"/><path class="st-s k-wh" d="M90 80v12M84 86h12"/></g>' +
      '<path class="st-s k-road" d="M4 100h112"/>' +
      '<g class="k-pin"><path class="st-al" d="M100 12a9 9 0 0 1 9 9c0 7-9 15-9 15s-9-8-9-15a9 9 0 0 1 9-9z"/><circle class="st-v" cx="100" cy="21" r="2.6"/></g>'
    ];
    ts.forEach(function(t, k){ if (ic[k]) t.insertAdjacentHTML('beforeend', open + ic[k] + '</svg>'); });
  })();

  /* ---------- cierre: el nombre grande ---------- */
  (function(){
    var f = $('footer .wrap'); if (!f) return;
    var m = document.createElement('div'); m.className = 'mark4'; m.setAttribute('aria-hidden', 'true');
    m.innerHTML = 'Casa Edel'.split('').map(function(ch, i){ return ch === ' ' ? '<span class="sp" style="--i:' + i + '"></span>' : '<span style="--i:' + i + '">' + ch + '</span>'; }).join('');
    f.appendChild(m);
    if (REDUCE || !('IntersectionObserver' in window)){ m.classList.add('in'); return; }
    new IntersectionObserver(function(es, o){ es.forEach(function(e){ if (e.isIntersecting){ m.classList.add('in'); o.disconnect(); } }); }, { threshold: .25 }).observe(m);
  })();

  /* ---------- luz que sigue al puntero dentro de cada ficha ---------- */
  if (FINE) document.addEventListener('pointermove', function(e){
    var t = e.target.closest && e.target.closest('.card .tile'); if (!t) return;
    var r = t.getBoundingClientRect();
    t.style.setProperty('--sx', (e.clientX - r.left) + 'px'); t.style.setProperty('--sy', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* ---------- la foto de la ficha viaja hasta la ventana del artículo ---------- */
  if (!REDUCE && document.startViewTransition){
    var passing = false, busy = false;
    document.addEventListener('click', function(e){
      if (passing || busy) return;
      var el = e.target.closest && e.target.closest('[data-open]'); if (!el) return;
      var card = el.closest('.card'); if (!card) return;
      var ph = card.querySelector('.tile .ph.on') || card.querySelector('.tile .ph'); if (!ph) return;
      if (document.querySelector('dialog[open]')) return;
      e.preventDefault(); e.stopImmediatePropagation();
      busy = true; root.classList.add('vt4');
      ph.style.viewTransitionName = 'pdimg';
      var done = function(){ busy = false; root.classList.remove('vt4'); var n = $('#pd .tile .ph'); if (n) n.style.viewTransitionName = ''; ph.style.viewTransitionName = ''; };
      try {
        var vt = document.startViewTransition(function(){
          ph.style.viewTransitionName = '';
          passing = true; try { el.click(); } finally { passing = false; }
          var n = $('#pd .tile .ph'); if (n) n.style.viewTransitionName = 'pdimg';
        });
        vt.finished.then(done, done);
      } catch (err){ done(); passing = true; try { el.click(); } finally { passing = false; } }
    }, true);
  }
})();
