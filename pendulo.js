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
    scene(2, '<div class="pn-ny"><div class="hx-title"><span class="ln"><span>Feliz</span></span> <span class="ln"><span>año</span></span></div>' +
      '<div class="pn-neon"><img src="img/portada/pendulo-2027-off.webp" width="1400" height="597" alt="2027" decoding="async"><img class="on" src="img/portada/pendulo-2027-on.webp" width="1400" height="597" alt="" decoding="async"></div></div>', 'Gracias por elegirnos un año más.'),
    scene(3, h1, 'Todo para la instalación: cables, protecciones, iluminación y herramientas.', true)
  ];

  /* detalles de cada fondo: cables en el claro, chispas en el rojo, los productos de siempre en el azul */
  S[0].el.insertAdjacentHTML('afterbegin', '<img class="pn-cab a" src="img/portada/pendulo-cables-a.webp" width="1100" height="786" alt="" decoding="async"><img class="pn-cab b" src="img/portada/pendulo-cables-b.webp" width="1100" height="786" alt="" decoding="async">');
  var cabs = S[0].el.querySelectorAll('.pn-cab');
  var CV = document.createElement('canvas'); CV.className = 'pn-sp'; S[1].el.insertBefore(CV, S[1].el.firstChild);
  var row = hx.querySelector('.vt-row'); if (row){
    /* los mismos productos, recortados sin fondo */
    [].forEach.call(row.querySelectorAll('img'), function(i){ var m = /dark\/([a-z]+)-/.exec(i.getAttribute('src')); if (m){ i.removeAttribute('srcset'); i.src = 'img/portada/pendulo-' + m[1] + '.webp'; } });
    S[2].el.insertBefore(row, S[2].el.firstChild);
  }

  /* fuegos artificiales chicos: chispas que se abren, frenan y caen */
  var cx = CV.getContext('2d'), sp = [], dpr = 1, next = 0, COL = ['255,247,234', '255,214,140', '255,184,92'];
  var burst = function(x, y, n, v){ var c = COL[Math.random() * 3 | 0]; for (var i = 0; i < n; i++){ var a = 6.283 * i / n + Math.random() * .18, k = v * (.62 + Math.random() * .42); sp.push({ x: x, y: y, px: x, py: y, vx: Math.cos(a) * k, vy: Math.sin(a) * k, t: 0, l: 1.1 + Math.random() * .8, c: c }); } };
  var sparks = function(dt, on){
    if (on){ next -= dt; if (next <= 0){ next = .55 + Math.random() * .5; var l = Math.random() < .5, m = W <= 900;
      burst(W * (l ? .05 + Math.random() * .2 : .75 + Math.random() * .2), H * (m ? (Math.random() < .6 ? .06 + Math.random() * .14 : .86 + Math.random() * .08) : .12 + Math.random() * .6), m ? 26 : 40, (m ? 130 : 250) * (.7 + Math.random() * .5)); } }
    if (!sp.length && !CV.dirty) return;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H); cx.lineCap = 'round'; CV.dirty = sp.length > 0;
    for (var i = sp.length - 1; i >= 0; i--){ var o = sp[i], d = Math.pow(.12, dt); o.t += dt; if (o.t > o.l){ sp.splice(i, 1); continue; }
      o.vx *= d; o.vy = o.vy * d + 95 * dt; o.px += (o.x - o.px) * .22; o.py += (o.y - o.py) * .22; o.x += o.vx * dt; o.y += o.vy * dt;
      var q = 1 - o.t / o.l; cx.strokeStyle = 'rgba(' + o.c + ',' + (q * .95).toFixed(3) + ')'; cx.lineWidth = .8 + 1.5 * q; cx.beginPath(); cx.moveTo(o.px, o.py); cx.lineTo(o.x, o.y); cx.stroke(); }
  };

  var P = el('pn-p'), C = el('pn-c'), G = el('pn-g'), F = new Image();
  P.setAttribute('aria-hidden', 'true'); F.className = 'pn-f'; F.alt = ''; F.width = 512; F.height = 1700;
  F.srcset = 'img/portada/pendulo-foco-m.webp 256w, img/portada/pendulo-foco.webp 512w'; F.sizes = '(max-width:900px) 80px, 120px';
  P.appendChild(C); P.appendChild(G); P.appendChild(F); hx.appendChild(P);

  var W, H, D, A, R;
  var size = function(){
    W = hx.clientWidth; H = hx.clientHeight; var mob = W <= 900;
    D = W * (mob ? 1 : .78);                                   /* cuánto más arriba está el punto del que cuelga */
    var fh = Math.round(H * (mob ? .4 : .47)), fw = fh * 512 / 1700, end = D + H * (mob ? .86 : .88);
    A = Math.atan((W / 2 + fw * .3) / D) + .02;                /* llega hasta que el corte sale de la pantalla */
    R = D + H + W;
    dpr = Math.min(devicePixelRatio || 1, 2); CV.width = W * dpr; CV.height = H * dpr;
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
    /* los cables acompañan apenas el envión; el 2027 se prende cuando el cordón lo termina de pasar */
    var sw = sn / Math.sin(A) * Math.min(16, W * .012);
    cabs[0].style.transform = 'translate3d(' + sw.toFixed(1) + 'px,0,0)'; cabs[1].style.transform = 'translate3d(' + (-sw).toFixed(1) + 'px,0,0)';
    S[1].el.classList.toggle('lit', cur === 1 || ((cur + 1) % 3 === 1 && ph > .56));
    S[cur].t.style.transform = 'translate3d(' + (dir * m * .5 * q * q).toFixed(1) + 'px,0,0)';
  };
  var fixed = function(i){ cur = i; show(); S[(i + 1) % 3].el.classList.remove('on'); };

  size();
  if (REDUCE){ fixed(2); P.style.display = 'none'; addEventListener('resize', size); return; }
  show(); ph = .1; draw();

  var vis = true, held = false, going = false, last = 0, raf = 0;
  var frame = function(now){
    raf = 0; if (!vis || held || document.hidden || !going) return;
    var dt = Math.min(50, now - last); ph += dt / HALF; last = now;
    if (ph >= 1){ ph -= 1; cur = (cur + 1) % 3; dir = -dir; show(); }
    draw(); sparks(dt / 1000, S[1].el.classList.contains('lit') && !(cur === 1 && ph > .6)); raf = requestAnimationFrame(frame);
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
  window.__pn = { set: function(c, d, p){ going = false; cur = c; dir = d; ph = p; show(); draw(); if (c === 1) for (var i = 0; i < 90; i++) sparks(.016, true); } };
})();
