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

  /* ---------- portada: el tablero que se arma ---------- */
  (function(){
    var hx = $('#portada'), stage = $('#spec'); if (!hx || !stage) return;
    hx.classList.add('tb');
    var W = 56, G = 8, X0 = 58, o = [], i = 0;
    var mod = function(x, y, n, label, wide){
      var w = wide ? W * 2 + G : W, cx = x + w / 2, k = i++;
      var g = '<g class="tb-m" style="--i:' + k + '">';
      g += '<rect class="tb-body" x="' + x + '" y="' + y + '" width="' + w + '" height="124" rx="7"/>';
      g += '<circle class="tb-scr" cx="' + cx + '" cy="' + (y + 13) + '" r="4.5"/><circle class="tb-scr" cx="' + cx + '" cy="' + (y + 111) + '" r="4.5"/>';
      g += '<rect class="tb-win" x="' + (cx - 15) + '" y="' + (y + 30) + '" width="30" height="58" rx="5"/>';
      g += '<rect class="tb-lev" style="--i:' + k + '" x="' + (cx - 10) + '" y="' + (y + 34) + '" width="20" height="28" rx="4"/>';
      g += '<rect class="tb-ind" style="--i:' + k + '" x="' + (cx - 6) + '" y="' + (y + 23) + '" width="12" height="4" rx="2"/>';
      g += '<text class="tb-tx" x="' + cx + '" y="' + (y + 102) + '">' + label + '</text>';
      if (wide) g += '<circle class="tb-l2" cx="' + (x + 18) + '" cy="' + (y + 60) + '" r="7"/><text class="tb-tx" x="' + (x + 18) + '" y="' + (y + 63.5) + '">T</text>';
      g += '</g>';
      /* el cable que baja a la canaleta */
      g += '<path class="tb-w ' + n + '" style="--i:' + k + '" pathLength="1" d="M' + cx + ' ' + (y + 124) + 'v20"/>';
      return g;
    };
    var cols = ['r', 'b', 'y'];
    var row = function(y, labels, first){
      var x = X0, s = '';
      /* riel DIN y peine de alimentación */
      s += '<g class="tb-fade"><path class="tb-l2" d="M40 ' + (y + 46) + 'H480M40 ' + (y + 78) + 'H480"/><path class="tb-l" d="M' + (X0 + 20) + ' ' + (y - 12) + 'H' + (X0 + 6 * W + 5 * G - 20) + '"/></g>';
      labels.forEach(function(l, n){
        var wide = first && n === 0;
        s += mod(x, y, cols[n % 3], l, wide); x += (wide ? W * 2 + G : W) + G;
      });
      /* canaleta ranurada */
      s += '<g class="tb-fade"><rect class="tb-l2" x="40" y="' + (y + 144) + '" width="440" height="24" rx="4"/>';
      for (var q = 0; q < 21; q++) s += '<path class="tb-l2" d="M' + (52 + q * 20.8) + ' ' + (y + 150) + 'v12"/>';
      return s + '</g>';
    };
    o.push('<svg class="tb-svg" viewBox="0 0 520 640" role="img" aria-label="Tablero eléctrico con térmicas y disyuntor">');
    o.push('<rect class="tb-l tb-box" pathLength="1" x="14" y="14" width="492" height="500" rx="20"/>');
    o.push('<g class="tb-fade"><rect class="tb-l2" x="28" y="28" width="464" height="472" rx="12"/><circle class="tb-scr" cx="40" cy="40" r="3.5"/><circle class="tb-scr" cx="480" cy="40" r="3.5"/><circle class="tb-scr" cx="40" cy="488" r="3.5"/><circle class="tb-scr" cx="480" cy="488" r="3.5"/></g>');
    o.push(row(70, ['2x40 30mA', 'C10', 'C16', 'C16', 'C20'], true));
    o.push(row(280, ['C10', 'C10', 'C16', 'C20', 'C25', 'C32'], false));
    /* la salida: tres conductores que bajan del tablero, con la corriente pasando */
    [['r', 236], ['b', 260], ['y', 284]].forEach(function(c, n){
      var d = 'M' + c[1] + ' 514V' + (560 + n * 14) + 'q0 14 14 14H560';
      o.push('<path class="tb-out ' + c[0] + '" d="' + d + '"/><path class="tb-pl" style="--i:' + n + '" d="' + d + '"/>');
    });
    o.push('</svg>');
    stage.insertAdjacentHTML('beforeend', o.join(''));
    var svg = $('.tb-svg', stage);
    var go = function(){ requestAnimationFrame(function(){ requestAnimationFrame(function(){ svg.classList.add('go'); }); }); };
    if (REDUCE){ svg.classList.add('go'); return; }
    if (root.classList.contains('intro-on')){
      var mo = new MutationObserver(function(){ if (!root.classList.contains('intro-on')){ mo.disconnect(); go(); } });
      mo.observe(root, { attributes: true, attributeFilter: ['class'] });
      setTimeout(function(){ mo.disconnect(); go(); }, 9000);
    } else go();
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
