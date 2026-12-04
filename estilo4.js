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

  /* ---------- cursor ---------- */
  if (FINE && !REDUCE){
    var ring = document.createElement('div'); ring.className = 'cur4'; ring.setAttribute('aria-hidden', 'true'); ring.innerHTML = '<b>Ver</b>';
    var dot = document.createElement('div'); dot.className = 'cur4-dot'; dot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ring); document.body.appendChild(dot);
    var tx = -100, ty = -100, x = -100, y = -100, run = 0;
    var step = function(){
      x += (tx - x) * .2; y += (ty - y) * .2;
      ring.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      run = (Math.abs(tx - x) > .15 || Math.abs(ty - y) > .15) ? requestAnimationFrame(step) : 0;
    };
    var cls = function(n, on){ root.classList.toggle(n, !!on); };
    addEventListener('pointermove', function(e){
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0)';
      if (!root.classList.contains('c4')){ x = tx; y = ty; root.classList.add('c4'); }
      var t = e.target, c = t.closest ? t : t.parentElement; if (!c) return;
      /* las ventanas (dialog) se dibujan por encima de todo: ahí vuelve el cursor del sistema */
      var off = !!c.closest('dialog');
      var view = !off && !!c.closest('.card .tile,.rubro,.job,.hx-obj,.rel .rt');
      var text = !off && !view && !!c.closest('input,textarea');
      var link = !off && !view && !text && !!c.closest('a,button,select,label,[role="tab"],summary');
      cls('c4-off', off); cls('c4-view', view); cls('c4-text', text); cls('c4-link', link);
      if (!run) run = requestAnimationFrame(step);
    }, { passive: true });
    addEventListener('pointerdown', function(){ cls('c4-down', 1); });
    addEventListener('pointerup', function(){ cls('c4-down', 0); });
    document.addEventListener('pointerleave', function(){ root.classList.remove('c4'); });
    addEventListener('blur', function(){ root.classList.remove('c4'); });
  }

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
