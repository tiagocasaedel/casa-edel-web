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

  /* ---------- cursor: solo un anillo fino detrás de la flecha ---------- */
  if (FINE && !REDUCE){
    var ring = document.createElement('div'); ring.className = 'cur4'; ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ring);
    var tx = -100, ty = -100, x = -100, y = -100, run = 0;
    var step = function(){
      x += (tx - x) * .22; y += (ty - y) * .22;
      ring.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      run = (Math.abs(tx - x) > .15 || Math.abs(ty - y) > .15) ? requestAnimationFrame(step) : 0;
    };
    addEventListener('pointermove', function(e){
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      if (!root.classList.contains('c4')){ x = tx; y = ty; root.classList.add('c4'); }
      var t = e.target, c = t.closest ? t : t.parentElement; if (!c) return;
      root.classList.toggle('c4-off', !!c.closest('dialog,input,textarea'));
      root.classList.toggle('c4-link', !!c.closest('a,button,select,label,[role="tab"],summary'));
      if (!run) run = requestAnimationFrame(step);
    }, { passive: true });
    addEventListener('pointerdown', function(){ root.classList.add('c4-down'); });
    addEventListener('pointerup', function(){ root.classList.remove('c4-down'); });
    document.addEventListener('pointerleave', function(){ root.classList.remove('c4'); });
    addEventListener('blur', function(){ root.classList.remove('c4'); });
  }

  /* ---------- portada: focos colgantes, dibujados acá, que se prenden en cadena y cuelgan como péndulos ---------- */
  (function(){
    var hx = $('#portada'); if (!hx) return;
    hx.classList.add('fc');
    var small = innerWidth < 900;
    /* x en % del ancho; largo del cable en px; ancho del foco en px */
    var B = small
      ? [[12, 96, 34], [50, 36, 40], [88, 96, 34]]
      : [[5, 320, 56], [17, 180, 68], [31, 64, 56], [50, 22, 70], [69, 64, 56], [83, 180, 68], [95, 320, 56]];
    var bulb = '<svg viewBox="0 0 80 170" aria-hidden="true"><rect class="fc-cap" x="30" y="0" width="20" height="9" rx="2"/>' +
      '<path class="fc-sock" d="M25 9h30v30c0 3-3 5-6 5H31c-3 0-6-2-6-5z"/><path class="fc-ridge" d="M25 17h30M25 24h30M25 31h30"/>' +
      '<path class="fc-glass" d="M28 44C28 62 9 80 9 106a31 31 0 0 0 62 0C71 80 52 62 52 44Z"/>' +
      '<path class="fc-post" d="M35 44 31 84M45 44l4 40"/>' +
      '<path class="fc-fil" d="M31 84l3.6 26 3.6-26 3.6 26 3.6-26 3.6 26"/>' +
      '<path class="fc-shine" d="M19 96c1-10 6-19 12-27"/></svg>';
    var row = document.createElement('div'); row.className = 'fc-row'; row.setAttribute('aria-hidden', 'true');
    row.innerHTML = '<svg width="0" height="0" style="position:absolute"><defs>' +
      '<linearGradient id="fcBrass" x1="0" x2="1"><stop offset="0" stop-color="#4c3a1e"/><stop offset=".35" stop-color="#d0ac62"/><stop offset=".6" stop-color="#8e6f38"/><stop offset="1" stop-color="#3a2c16"/></linearGradient>' +
      '<radialGradient id="fcWarm" cx=".5" cy=".62" r=".6"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".55"/><stop offset=".6" stop-color="#ffb65c" stop-opacity=".2"/><stop offset="1" stop-color="#ff9a3c" stop-opacity=".1"/></radialGradient>' +
      '</defs></svg>' + B.map(function(b){
        return '<span class="fc-b" style="--x:' + b[0] + '%;--l:' + b[1] + 'px;--w:' + b[2] + 'px"><i class="fc-glow"></i><span class="fc-cord"></span><i class="fc-halo"></i>' + bulb + '</span>';
      }).join('');
    hx.appendChild(row);
    var els = $$('.fc-b', row);
    var n = 0, lit = function(){ hx.style.setProperty('--lit', (n / els.length).toFixed(3)); };
    var on = function(b){ b.classList.add('on'); if (!REDUCE) b.classList.add('flick'); n++; lit(); };
    if (REDUCE){ els.forEach(on); return; }

    /* péndulos: cada foco tiene su largo, así que cada uno oscila a su ritmo (los cortos más rápido, los largos más lento).
       El empujón viene de frenar o acelerar el scroll, como lo que cuelga en un colectivo; el aire lo va frenando. */
    var P = els.map(function(el, k){
      var L = B[k][1] + B[k][2] * 1.4;                       /* del techo al centro del foco */
      return { el: el, th: 0, om: 0, w2: 2400 / Math.max(120, L + 160), g: 1 / Math.sqrt(Math.max(120, L + 160)), c: .42 + (k % 3) * .05 };
    });
    var last = 0, loop = 0, vis = true, sy = scrollY, sv = 0, st = performance.now(), push = 0;
    var frame = function(now){
      var dt = Math.min(.034, (now - last) / 1000 || .016); last = now;
      var live = false, steps = 2, h = dt / steps;
      for (var s = 0; s < steps; s++) P.forEach(function(p){
        p.om += (-p.w2 * Math.sin(p.th) - p.c * p.om + push * p.g) * h;
        p.th += p.om * h;
      });
      push *= Math.pow(.02, dt);                              /* el empujón se apaga en una fracción de segundo */
      P.forEach(function(p){
        if (p.th > .16){ p.th = .16; p.om *= .2; } else if (p.th < -.16){ p.th = -.16; p.om *= .2; }
        p.el.style.transform = 'rotate(' + (p.th * 57.2958).toFixed(3) + 'deg)';
        if (Math.abs(p.th) > .0006 || Math.abs(p.om) > .002) live = true;
      });
      if (vis && (live || Math.abs(push) > .01)) loop = requestAnimationFrame(frame);
      else { loop = 0; }
    };
    var wake = function(){ if (!loop && vis){ last = performance.now(); loop = requestAnimationFrame(frame); } };
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ vis = es[0].isIntersecting; if (vis) wake(); }).observe(hx);
    addEventListener('scroll', function(){
      var now = performance.now(), dt = Math.max(8, now - st) / 1000, v = (scrollY - sy) / dt;   /* px por segundo */
      var dv = v - sv; sv += dv * .5; sy = scrollY; st = now;
      /* lo que mueve a un péndulo es el cambio de velocidad, no la velocidad */
      push += Math.max(-9, Math.min(9, dv * .012));
      wake();
    }, { passive: true });

    var chain = function(){
      var mid = (els.length - 1) / 2;
      els.slice().sort(function(a, b){ return Math.abs(els.indexOf(a) - mid) - Math.abs(els.indexOf(b) - mid); })
        .forEach(function(b, k){ setTimeout(function(){ on(b); }, 500 + k * 240); });
      /* una corriente de aire muy leve al prenderse, para que no arranquen clavados */
      setTimeout(function(){ push += 2.2; wake(); }, 900);
      var idle = function(){
        setTimeout(function(){
          if (!document.hidden && vis){ var b = els[Math.floor(Math.random() * els.length)]; b.classList.remove('flick', 'dip'); void b.offsetWidth; b.classList.add('dip'); }
          idle();
        }, 7000 + Math.random() * 7000);
      };
      setTimeout(idle, 5000);
    };
    if (root.classList.contains('intro-on')){
      var mo = new MutationObserver(function(){ if (!root.classList.contains('intro-on')){ mo.disconnect(); chain(); } });
      mo.observe(root, { attributes: true, attributeFilter: ['class'] });
      setTimeout(function(){ mo.disconnect(); if (!n) chain(); }, 9000);
    } else chain();
  })();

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
