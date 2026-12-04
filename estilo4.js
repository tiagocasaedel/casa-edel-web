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
    /* por ahora solo en la página de prueba, hasta que se apruebe */
    if (!/prueba\.html/.test(location.pathname)) return;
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

  /* ---------- el cable que baja con el scroll (margen derecho) ---------- */
  (function(){
    var main = $('main'), hx = $('#portada'); if (!main || !hx || REDUCE) return;
    var NS = 'http://www.w3.org/2000/svg';
    var cb = document.createElement('div'); cb.className = 'cb4'; cb.setAttribute('aria-hidden', 'true');
    cb.innerHTML = '<svg><path class="cb4-track"/><path class="cb4-fill"/><path class="cb4-shine"/></svg><span class="cb4-plug"></span><span class="cb4-head"></span>';
    main.appendChild(cb);
    var svg = $('svg', cb), pt = $('.cb4-track', cb), pf = $('.cb4-fill', cb), ps = $('.cb4-shine', cb), head = $('.cb4-head', cb), band = $('.tick.t-red');
    var nodes = [], top = 0, len = 0, total = 0, tk = 0;
    var xAt = function(y){ return 15 + 9 * Math.sin(y / 140) * Math.min(1, y / 120) * Math.min(1, Math.max(0, (len - y) / 160)); };
    var layout = function(){
      top = hx.offsetTop + hx.offsetHeight; len = Math.max(0, main.offsetHeight - top - 26);
      cb.style.top = top + 'px'; cb.style.height = (len + 26) + 'px'; svg.setAttribute('height', len); svg.style.height = len + 'px';
      var d = 'M15 0'; for (var y = 16; y < len; y += 16) d += 'L' + xAt(y).toFixed(1) + ' ' + y; d += 'L15 ' + len;
      pt.setAttribute('d', d); pf.setAttribute('d', d); ps.setAttribute('d', d);
      total = pf.getTotalLength ? pf.getTotalLength() : len;
      pf.style.strokeDasharray = ps.style.strokeDasharray = total + ' ' + total;
      var hs = $$('section.block:not([hidden]) .h2', main), mr = main.getBoundingClientRect();
      while (nodes.length < hs.length){ var n = document.createElement('span'); n.className = 'cb4-node'; cb.insertBefore(n, head); nodes.push(n); }
      nodes.forEach(function(n, k){
        if (!hs[k]){ n.style.display = 'none'; n._y = null; return; }
        var r = hs[k].getBoundingClientRect(); n._y = r.top - mr.top - top + Math.min(r.height / 2, 40);
        n.style.display = ''; n.style.top = n._y + 'px'; n.style.left = xAt(n._y).toFixed(1) + 'px';
      });
      draw();
    };
    var draw = function(){
      tk = 0; if (!len) return;
      var y = Math.max(0, Math.min(len, scrollY + innerHeight * .62 - (main.offsetTop + top))), p = y / len;
      pf.style.strokeDashoffset = ps.style.strokeDashoffset = (total * (1 - p)).toFixed(1);
      head.style.transform = 'translate(' + xAt(y).toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      head.style.opacity = p > .995 ? 0 : 1;
      nodes.forEach(function(n){ n.classList.toggle('lit', n._y != null && y >= n._y); });
      var done = p > .995; cb.classList.toggle('done', done); if (band) band.classList.toggle('plug', done);
    };
    addEventListener('scroll', function(){ if (!tk) tk = requestAnimationFrame(draw); }, { passive: true });
    addEventListener('resize', layout);
    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(main);
    layout();
  })();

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
