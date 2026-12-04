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

  /* ---------- portada: lámpara y llave ---------- */
  (function(){
    var hx = $('#portada'), stage = $('#spec'), bg = $('.hx-bg', hx || document); if (!hx || !stage || !bg) return;
    hx.classList.add('lz');
    var light = document.createElement('div'); light.className = 'lz-light'; bg.appendChild(light);
    var lamp = document.createElement('div'); lamp.className = 'lz-lamp'; lamp.setAttribute('aria-hidden', 'true');
    lamp.innerHTML = '<span class="lz-cord"></span><svg viewBox="0 0 260 150"><defs><linearGradient id="lzg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a3160"/><stop offset=".45" stop-color="#141937"/><stop offset="1" stop-color="#090c1e"/></linearGradient></defs><rect x="118" y="0" width="24" height="16" rx="3" class="lz-shade"/><path class="lz-shade" d="M130 14C70 14 22 58 14 112h232C238 58 190 14 130 14Z"/><ellipse class="lz-in" cx="130" cy="112" rx="116" ry="9"/><path class="lz-rim" d="M14 112a116 9 0 0 0 232 0"/><circle class="lz-bulb" cx="130" cy="118" r="20"/></svg><span class="lz-cone"></span>';
    hx.appendChild(lamp);
    var sw = document.createElement('button'); sw.type = 'button'; sw.className = 'lz-sw'; sw.setAttribute('aria-pressed', 'false');
    sw.innerHTML = '<span class="lz-plate"><span class="lz-key"></span><span class="lz-led"></span></span><span class="lz-cap"></span>';
    /* la llave para prender y apagar se sacó (4/12): la lámpara se prende sola al entrar */
    var cap = $('.lz-cap', sw), on = false, tm = 0;
    var set = function(v, quiet){
      on = v; hx.classList.toggle('on', on); sw.setAttribute('aria-pressed', on ? 'true' : 'false');
      sw.setAttribute('aria-label', on ? 'Apagar la luz' : 'Prender la luz'); cap.textContent = on ? 'Apagá la luz' : 'Prendé la luz';
      if (REDUCE || quiet) return;
      if (on){ hx.classList.remove('flick'); void hx.offsetWidth; hx.classList.add('flick'); }
      if (!quiet) kick(26);
    };
    /* péndulo: la lámpara cuelga de verdad. La empujan el mouse, el dedo y el scroll, y se va frenando sola */
    var th = 0, om = 0, last = 0, loop = 0, vis = true;
    var K = 26, C = 1.15, MAX = 16;
    var frame = function(now){
      var dt = Math.min(.033, (now - last) / 1000 || .016); last = now;
      om += (-K * th - C * om) * dt; th += om * dt;
      if (th > MAX){ th = MAX; om *= -.3; } else if (th < -MAX){ th = -MAX; om *= -.3; }
      lamp.style.rotate = th.toFixed(3) + 'deg';
      hx.style.setProperty('--dx', (-Math.tan(th * Math.PI / 180) * lamp.offsetHeight).toFixed(1) + 'px');
      if (vis && (Math.abs(th) > .02 || Math.abs(om) > .05)) loop = requestAnimationFrame(frame);
      else { loop = 0; if (vis){ th = 0; om = 0; lamp.style.rotate = '0deg'; hx.style.setProperty('--dx', '0px'); } }
    };
    function kick(v){ if (REDUCE) return; om = Math.max(-120, Math.min(120, om + v)); if (!loop){ last = performance.now(); loop = requestAnimationFrame(frame); } }
    if (!REDUCE){
      if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ vis = es[0].isIntersecting; }).observe(hx);
      hx.addEventListener('pointermove', function(e){ if (e.pointerType === 'mouse' && e.movementX) kick(e.movementX * .55); }, { passive: true });
      var px = null;
      hx.addEventListener('touchstart', function(e){ px = e.touches[0].clientX; }, { passive: true });
      hx.addEventListener('touchmove', function(e){ var x = e.touches[0].clientX; if (px != null) kick((x - px) * .9); px = x; }, { passive: true });
      var sy = scrollY;
      addEventListener('scroll', function(){ var d = scrollY - sy; sy = scrollY; if (vis && d) kick(d * .32); }, { passive: true });
    }
    set(false, true);
    sw.addEventListener('click', function(){ set(!on); });
    /* se prende sola al entrar, cuando termina la animación de entrada */
    var start = function(){ setTimeout(function(){ if (!on) set(true); }, 700); };
    if (REDUCE){ set(true, true); return; }
    if (root.classList.contains('intro-on')){
      var mo = new MutationObserver(function(){ if (!root.classList.contains('intro-on')){ mo.disconnect(); start(); } });
      mo.observe(root, { attributes: true, attributeFilter: ['class'] });
      setTimeout(function(){ mo.disconnect(); if (!on) set(true); }, 9000);
    } else start();
  })();

  /* ---------- el cable que baja con el scroll ---------- */
  (function(){
    var main = $('main'), hx = $('#portada'); if (!main || !hx || REDUCE) return;
    var cb = document.createElement('div'); cb.className = 'cb4'; cb.setAttribute('aria-hidden', 'true');
    cb.innerHTML = '<span class="cb4-fill"></span><span class="cb4-head"></span>';
    main.appendChild(cb);
    var nodes = [], top = 0, len = 0, tk = 0;
    var heads = function(){ return $$('section.block:not([hidden]) .h2', main); };
    var layout = function(){
      top = hx.offsetTop + hx.offsetHeight; len = Math.max(0, main.offsetHeight - top);
      cb.style.top = top + 'px'; cb.style.height = len + 'px';
      var hs = heads(), mr = main.getBoundingClientRect();
      while (nodes.length < hs.length){ var n = document.createElement('span'); n.className = 'cb4-node'; cb.appendChild(n); nodes.push(n); }
      nodes.forEach(function(n, i){
        if (!hs[i]){ n.style.display = 'none'; return; }
        var r = hs[i].getBoundingClientRect(); n._y = r.top - mr.top - top + Math.min(r.height / 2, 40);
        n.style.display = ''; n.style.top = n._y + 'px';
      });
      draw();
    };
    var draw = function(){
      tk = 0; if (!len) return;
      var y = Math.max(0, Math.min(len, scrollY + innerHeight * .62 - (main.offsetTop + top)));
      cb.style.setProperty('--cp', (y / len).toFixed(5)); cb.style.setProperty('--cy', y.toFixed(1) + 'px');
      nodes.forEach(function(n){ n.classList.toggle('lit', n._y != null && y >= n._y); });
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
