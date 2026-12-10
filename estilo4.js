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
  var LAB = true;   /* aprobado el 5/12: ya corre en toda la web */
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

  /* ---------- portada "vidriera": los seis productos alrededor del título ---------- */
  if (LAB) (function(){
    var hx = $('#portada'); if (!hx) return;
    hx.classList.add('vt');
    /* nombre, ancho, posición en compu, y en celular (los "d" solo se ven en pantallas grandes); f = cuánto se corre al bajar */
    var IT = [
      { n: 'cable',     alt: 'Rollo de cable',        css: '--w:25vw;--l:-2%;--t:6%;--rot:-6deg;--mw:52vw;--mr:-10%;--mt:1%',                 f: .22 },
      { n: 'disyuntor', alt: 'Disyuntor',             css: '--w:17vw;--r:2%;--t:12%;--rot:5deg;--mw:36vw;--ml:-5%;--mb:1%',                   f: .30 },
      { n: 'pinza',     alt: 'Pinza',                 css: '--w:16vw;--l:9%;--b:-5%;--rot:8deg;--mw:38vw;--mr:-3%;--mb:0%',                   f: .14 },
      { n: 'termica',   alt: 'Térmica',               css: '--w:14vw;--r:15%;--b:-7%;--rot:-4deg',                                              f: .10, d: 1 },
      { n: 'led',       alt: 'Lámpara LED',           css: '--w:11vw;--r:19%;--t:-2%;--bl:1.2px;--o:.85;--mw:30vw;--ml:0%;--mt:2%',            f: .40 },
      { n: 'llave',     alt: 'Llave de luz',          css: '--w:10vw;--l:20%;--t:0%;--bl:1.4px;--o:.8;--rot:-5deg',                            f: .46, d: 1 }
    ];
    var row = document.createElement('div'); row.className = 'vt-row'; row.setAttribute('aria-hidden', 'true');
    row.innerHTML = IT.map(function(it, k){
      return '<span class="vt-i' + (it.d ? ' d' : '') + '" style="--k:' + k + ';' + it.css + ';--d:' + (6 + (k * 1.3) % 3.2).toFixed(1) + 's;--dl:-' + (k * 1.1).toFixed(1) + 's">' +
        '<img src="img/portada/dark/' + it.n + '-600.webp" srcset="img/portada/dark/' + it.n + '-600.webp 600w, img/portada/dark/' + it.n + '-1000.webp 1000w" sizes="(max-width:900px) 50vw, 26vw" width="600" height="750" alt="" decoding="async"></span>';
    }).join('');
    hx.appendChild(row);
    var els = $$('.vt-i', row);
    var show = function(){ requestAnimationFrame(function(){ row.classList.add('in'); }); };
    if (root.classList.contains('intro-on')){
      var mo = new MutationObserver(function(){ if (!root.classList.contains('intro-on')){ mo.disconnect(); show(); } });
      mo.observe(root, { attributes: true, attributeFilter: ['class'] }); setTimeout(show, 9000);
    } else show();
    if (REDUCE) return;
    /* al bajar, cada producto se corre a su velocidad y con un poco de retraso: los de adelante más, los del fondo menos */
    var y = scrollY, loop = 0, vis = true;
    var frame = function(){
      y += (scrollY - y) * .09;
      els.forEach(function(el, k){ el.style.transform = 'translate3d(0,' + (-y * IT[k].f).toFixed(1) + 'px,0)'; });
      loop = (vis && Math.abs(scrollY - y) > .3) ? requestAnimationFrame(frame) : 0;
    };
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ vis = es[0].isIntersecting; if (vis && !loop) loop = requestAnimationFrame(frame); }).observe(hx);
    addEventListener('scroll', function(){ if (vis && !loop) loop = requestAnimationFrame(frame); }, { passive: true });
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
      busy = true; root.classList.add('vt4'); var d0 = $('#pd'); if (d0) d0.classList.add('novt');
      ph.style.viewTransitionName = 'pdimg';
      var done = function(){ busy = false; root.classList.remove('vt4'); var n = $('#pd .tile .ph'); if (n) n.style.viewTransitionName = ''; ph.style.viewTransitionName = ''; };
      try {
        var vt = document.startViewTransition(function(){
          ph.style.viewTransitionName = '';
          passing = true; try { el.click(); } finally { passing = false; }
          var n = $('#pd .tile .ph'); if (n) n.style.viewTransitionName = 'pdimg';
        });
        var dl = $('#pd'); if (dl && !dl._novt){ dl._novt = 1; dl.addEventListener('close', function(){ dl.classList.remove('novt'); }); }
        vt.finished.then(done, done);
      } catch (err){ done(); passing = true; try { el.click(); } finally { passing = false; } }
    }, true);
  }
})();
