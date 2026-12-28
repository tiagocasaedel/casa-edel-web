/* Fin de año (28/12/2026): la portada de siempre, con fuegos artificiales por detrás. Cada explosión ilumina los productos que tiene
   cerca, y cada tanto un cohete escribe "Feliz 2027" con sus chispas en el lugar del título. Tocar el fondo lanza uno. */
(function(){
  'use strict';
  var root = document.documentElement, ENERO = root.getAttribute('data-fin') === 'enero';
  if (!root.hasAttribute('data-fin') || !window.CEF) return;
  var hx = document.getElementById('portada'), h1 = document.getElementById('heroT'), lead = hx && hx.querySelector('.hx-lead'); if (!hx || !h1 || !lead) return;
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* título y bajada: el saludo y el de siempre ocupan el mismo lugar, así los botones no se mueven */
  var wrap = function(el, cls){ var w = document.createElement('div'); w.className = cls; el.parentNode.insertBefore(w, el); w.appendChild(el); return w; };
  var tw = wrap(h1, 'fd-t'), lw = wrap(lead, 'fd-l');
  var sal = document.createElement('p'); sal.className = 'hx-title';
  sal.innerHTML = ENERO ? '<span class="ln"><span>Feliz</span></span> <span class="ln"><span>año nuevo</span></span>' : '<span class="ln"><span>Gracias</span></span> <span class="ln"><span>por este año</span></span>';
  var sl = document.createElement('p'); sl.className = 'hx-lead';
  sl.textContent = ENERO ? 'Gracias por seguir eligiéndonos. Arrancamos el año con todo lo que necesitás para tu instalación.' : 'Por elegirnos y acompañarnos en 2026. Nos vemos en 2027, con más energía que nunca.';
  tw.appendChild(sal); lw.appendChild(sl);
  var set = function(n, up){ h1.classList.toggle('off', n !== 1); sal.classList.toggle('off', n !== 0); lead.classList.toggle('off', n !== 1); sl.classList.toggle('off', n === 1); h1.classList.toggle('up', !!up); sal.classList.toggle('up', !!up); };
  set(0);
  if (REDUCE) return;

  if (getComputedStyle(hx).position === 'static') hx.style.position = 'relative';
  var cv = document.createElement('canvas'); cv.className = 'fd-cv'; cv.setAttribute('aria-hidden', 'true');
  var row = hx.querySelector('.vt-row'); hx.insertBefore(cv, row || null);
  var items = row ? [].slice.call(row.querySelectorAll('.vt-i')) : [], mob = innerWidth < 900;

  var F = window.CEF(cv, { q: mob ? .7 : 1, onburst: function(x, y, c, r){
    /* la luz de la explosión pega en los productos cercanos */
    var b = cv.getBoundingClientRect();
    items.forEach(function(el){ var k = el.getBoundingClientRect(); if (!k.width) return; var d = Math.hypot(k.left + k.width / 2 - b.left - x, k.top + k.height / 2 - b.top - y), f = 1 - d / (r * 3.4); if (f <= .08 || !el.animate) return;
      el.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(' + (1 + .75 * f).toFixed(2) + ')', offset: .08 }, { filter: 'brightness(1)' }], { duration: 1100, easing: 'ease-out' }); });
  } });

  /* repertorio: que no sean todas iguales, con el oro como color principal */
  var KIND = [ { k: 'peonia', c: 'oro', pistilo: 1 }, { k: 'sauce', c: 'oro' }, { k: 'peonia', c: 'rojo', c2: 'crema' }, { k: 'sauce', c: 'crema' }, { k: 'peonia', c: 'azul', c2: 'crema', pistilo: 1 }, { k: 'anillo', c: 'oro', pistilo: 1 } ], ki = 0, side = 0;
  var pick = function(){ var o = {}, s = KIND[ki++ % KIND.length]; for (var i in s) o[i] = s[i]; var u = Math.min(F.w, 1500); o.r = (mob ? F.w * .34 : u * .135) * (.8 + Math.random() * .45); return o; };
  /* lejos del texto: a los costados y arriba en compu; arriba y abajo en el celular */
  var spot = function(){ side = 1 - side; return mob ? [F.w * (.14 + Math.random() * .72), F.h * (side ? .06 + Math.random() * .13 : .8 + Math.random() * .1)] : [F.w * (side ? .19 + Math.random() * .15 : .66 + Math.random() * .15), F.h * (.13 + Math.random() * .4)]; };
  var fire = function(){ var p = spot(); F.rocket(p[0], p[1], pick()); };

  /* "Feliz 2027" en chispas, del tamaño del título */
  var sm = null, box = null;
  var prep = function(){
    var a = tw.getBoundingClientRect(), b = cv.getBoundingClientRect(), cs = getComputedStyle(h1.querySelector('.ln > span') || h1), w = Math.min(F.w * .94, Math.max(a.width, mob ? F.w * .9 : 560)), h = a.height * 1.08;
    box = { x: a.left - b.left + a.width / 2 - w / 2, y: a.top - b.top - h * .04, w: w, h: h };
    sm = F.sample(w, h, function(g){
      g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff';
      var put = function(tx, wt, maxW, capH, base){ var s = 100; g.font = wt + ' 100px ' + cs.fontFamily; try { g.fontStretch = 'condensed'; } catch(e){} var m = g.measureText(tx), k = Math.min(maxW / m.width, capH / m.actualBoundingBoxAscent); g.font = wt + ' ' + (s * k).toFixed(1) + 'px ' + cs.fontFamily; g.fillText(tx, w / 2, base); };
      put('Feliz', 700, w * (mob ? .4 : .5), h * .25, h * .27); put('2027', 700, w * (mob ? .8 : .96), h * .6, h * .95);
    }, mob ? 1000 : 2100);
  };

  /* guion: saludo → un cohete escribe 2027 → se deshace → materiales eléctricos → saludo… */
  var t = 0, st = 0, nextF = .1, salvo = 3;
  var plan = function(dt){
    t += dt; nextF -= dt;
    if (nextF <= 0 && st !== 1){ fire(); if (salvo > 0){ salvo--; nextF = .28; } else nextF = (st === 2 ? 1.5 : 1.7) + Math.random() * 1.3; }
    if (st === 0 && t > 5.4){ st = 1; t = 0; prep(); var x = box.x + box.w / 2, y = box.y + box.h * .5;
      F.rocket(x, y, { up: .95 }, function(){ st = 2; t = 0; nextF = 1.7; salvo = 2; set(-1, true); F.write(sm, box.x, box.y, x, y, { r: mob ? F.w * .42 : Math.min(330, F.h * .46) }); }); }
    else if (st === 2 && t > 5.6){ st = 3; t = 0; F.release(); }
    else if (st === 3 && t > 1.05){ st = 4; t = 0; set(1); }
    else if (st === 4 && t > 7){ st = 0; t = 0; set(0); salvo = 1; }
  };

  var vis = true, going = false, raf = 0, last = 0;
  var frame = function(now){ raf = 0; if (!vis || document.hidden || !going) return; var dt = (now - last) / 1000; last = now; if (dt > .25) dt = .016; plan(Math.min(dt, .05)); F.step(dt); raf = requestAnimationFrame(frame); };
  var go = function(){ if (!raf){ last = performance.now(); raf = requestAnimationFrame(frame); } };
  var start = function(){ if (!going){ going = true; F.size(); go(); } };
  if (root.classList.contains('intro-on')){ var mo = new MutationObserver(function(){ if (!root.classList.contains('intro-on')){ mo.disconnect(); start(); } }); mo.observe(root, { attributes: true, attributeFilter: ['class'] }); setTimeout(start, 9500); } else start();
  if ('IntersectionObserver' in window) new IntersectionObserver(function(e){ vis = e[0].isIntersecting; if (vis) go(); }).observe(hx);
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) go(); });
  var rz, lw0 = innerWidth; addEventListener('resize', function(){ clearTimeout(rz); rz = setTimeout(function(){ if (innerWidth === lw0 && mob) return; lw0 = innerWidth; mob = innerWidth < 900; F.clear(); F.size(); if (st > 0 && st < 4){ st = 4; t = 0; set(1); } }, 200); });
  hx.addEventListener('click', function(e){ if (e.target.closest('a,button')) return; var b = cv.getBoundingClientRect(); F.rocket(e.clientX - b.left, e.clientY - b.top, pick()); });
  window.__fd = { F: F, get st(){ return st; }, get t(){ return t; } };
})();
