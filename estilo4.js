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
