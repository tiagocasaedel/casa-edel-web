/* PRUEBA 28/12/2026: portada con péndulo (pedido de Tiago). Solo en prueba.html.
   Tres escenas en ronda: logo → feliz año → materiales eléctricos. La línea del cordón es el corte: de un lado
   sigue la escena anterior, del lado que el péndulo ya pasó está la siguiente. */
(function(){
  'use strict';
  var hx = document.getElementById('portada'); if (!hx) return;
  var root = document.documentElement, copy = hx.querySelector('.hx-copy'), acts = hx.querySelector('.hx-acts');
  if (!copy || !acts) return;
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var el = function(c, h){ var d = document.createElement('div'); d.className = c; if (h) d.innerHTML = h; return d; };

  var scene = function(n, top, lead, own){
    var s = el('pn-s pn-' + n), i = el('pn-in'), t = el('pn-t');
    if (typeof top === 'string') t.innerHTML = top; else t.appendChild(top);
    i.appendChild(t);
    var p = document.createElement('p'); p.className = 'hx-lead'; p.textContent = lead; i.appendChild(p);
    var a = own ? acts : acts.cloneNode(true); i.appendChild(a);
    /* los botones se repiten en cada fondo: para el teclado y el lector de pantalla hay uno solo */
    if (!own){ s.setAttribute('aria-hidden', 'true'); [].forEach.call(a.querySelectorAll('a'), function(x){ x.tabIndex = -1; }); }
    s.appendChild(i); hx.appendChild(s); return { el: s, t: t };
  };
  hx.classList.add('pn');
  var h1 = hx.querySelector('.hx-title');
  var S = [
    scene(1, '<img src="img/portada/logo-grande.webp" width="1083" height="279" alt="">', 'Casa central y Express, en Santa Fe.'),
    scene(2, '<div class="hx-title"><span class="ln"><span>Feliz</span></span> <span class="ln"><span>año</span></span></div>', 'Gracias por elegirnos un año más.'),
    scene(3, h1, 'Todo para la instalación: cables, protecciones, iluminación y herramientas.', true)
  ];

  var P = el('pn-p'), C = el('pn-c'), G = el('pn-g'), F = new Image();
  P.setAttribute('aria-hidden', 'true'); F.className = 'pn-f'; F.alt = ''; F.width = 512; F.height = 1700;
  F.srcset = 'img/portada/pendulo-foco-m.webp 256w, img/portada/pendulo-foco.webp 512w'; F.sizes = '(max-width:900px) 110px, 170px';
  P.appendChild(C); P.appendChild(G); P.appendChild(F); hx.appendChild(P);

  var W, H, D, A, R;
  var size = function(){
    W = hx.clientWidth; H = hx.clientHeight; var mob = W <= 900;
    D = W * (mob ? 1 : .78);                                   /* cuánto más arriba está el punto del que cuelga */
    var fh = Math.round(H * (mob ? .56 : .68)), fw = fh * 512 / 1700, end = D + H * (mob ? .9 : .93);
    A = Math.atan((W / 2 + fw * .3) / D) + .02;                /* llega hasta que el corte sale de la pantalla */
    R = D + H + W;
    P.style.top = -D + 'px'; C.style.height = (end - fh + 6) + 'px';
    F.style.cssText = 'left:0;top:' + (end - fh) + 'px;height:' + fh + 'px;width:' + fw + 'px';
    G.style.cssText = 'left:0;top:' + (end - fh * .33) + 'px;width:' + fh * 1.25 + 'px;height:' + fh * 1.25 + 'px';
  };

  var cur = 0, dir = 1, ph = 0, HALF = 4200;                    /* HALF: lo que tarda en ir de un lado al otro */
  var show = function(){ S.forEach(function(s, i){ var nx = (cur + 1) % 3; s.el.classList.toggle('on', i === cur || i === nx); s.el.style.zIndex = i === nx ? 2 : 1; s.el.style.clipPath = i === cur ? 'none' : 'inset(0 100% 0 0)'; s.t.style.transform = ''; }); };
  var draw = function(){
    var th = -dir * A * Math.cos(Math.PI * ph), sn = Math.sin(th), cs = Math.cos(th);
    P.style.transform = 'rotate(' + (-th * 180 / Math.PI).toFixed(3) + 'deg)';
    var x = W / 2, fx = x + R * sn, fy = -D + R * cs, far = dir > 0 ? -3 * W : 4 * W;
    var nx = S[(cur + 1) % 3];
    nx.el.style.clipPath = 'polygon(' + x + 'px ' + (-D) + 'px,' + fx.toFixed(1) + 'px ' + fy.toFixed(1) + 'px,' + far + 'px ' + fy.toFixed(1) + 'px,' + far + 'px ' + (-D) + 'px)';
    /* el mensaje nuevo llega arrastrado por el péndulo y se acomoda; el viejo se corre apenas */
    var q = (1 - Math.cos(Math.PI * ph)) / 2, m = Math.min(90, W * .08);
    nx.t.style.transform = 'translate3d(' + (-dir * m * Math.pow(1 - q, 2)).toFixed(1) + 'px,0,0)';
    S[cur].t.style.transform = 'translate3d(' + (dir * m * .5 * q * q).toFixed(1) + 'px,0,0)';
  };
  var fixed = function(i){ cur = i; show(); S[(i + 1) % 3].el.classList.remove('on'); };

  size();
  if (REDUCE){ fixed(2); P.style.display = 'none'; addEventListener('resize', size); return; }
  show(); ph = .1; draw();

  var vis = true, held = false, going = false, last = 0, raf = 0;
  var frame = function(now){
    raf = 0; if (!vis || held || document.hidden || !going) return;
    ph += Math.min(50, now - last) / HALF; last = now;
    if (ph >= 1){ ph -= 1; cur = (cur + 1) % 3; dir = -dir; show(); }
    draw(); raf = requestAnimationFrame(frame);
  };
  var go = function(){ if (raf) return; last = performance.now(); raf = requestAnimationFrame(frame); };
  var start = function(){ if (going) return; going = true; go(); };
  if (root.classList.contains('intro-on')){
    var mo = new MutationObserver(function(){ if (!root.classList.contains('intro-on')){ mo.disconnect(); start(); } });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] }); setTimeout(start, 9000);
  } else start();
  new IntersectionObserver(function(e){ vis = e[0].isIntersecting; if (vis) go(); }).observe(hx);
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) go(); });
  var rz = 0; addEventListener('resize', function(){ cancelAnimationFrame(rz); rz = requestAnimationFrame(function(){ size(); draw(); }); });
  /* con el teclado: se queda quieto en la escena de los botones reales */
  acts.addEventListener('focusin', function(e){ if (e.target.matches(':focus-visible')){ held = true; fixed(2); P.style.visibility = 'hidden'; } });
  acts.addEventListener('focusout', function(){ if (held){ held = false; P.style.visibility = ''; show(); ph = .02; draw(); go(); } });
  window.__pn = { set: function(c, d, p){ going = false; cur = c; dir = d; ph = p; show(); draw(); } };
})();
