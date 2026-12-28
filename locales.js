/* PRUEBA 3 (28/12/2026): la portada son los dos locales de Casa Edel en 3D (renders propios, tools/locales/). Solo en prueba3.html.
   Se corta la luz y, cuando vuelve, está el otro local. Los mensajes y los fuegos, igual que en fin-de-ano.js. */
(function(){
  'use strict';
  var root = document.documentElement, ENERO = root.getAttribute('data-fin') === 'enero', hx = document.getElementById('portada'), h1 = document.getElementById('heroT');
  if (!root.hasAttribute('data-fin') || !hx || !h1 || !window.CEF) return;
  var lead = hx.querySelector('.hx-lead'), REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches, mob = innerWidth < 900;
  hx.classList.remove('vt'); hx.classList.add('lo'); var old = hx.querySelector('.vt-row'); if (old) old.remove();

  var wrap = function(el, cls){ var w = document.createElement('div'); w.className = cls; el.parentNode.insertBefore(w, el); w.appendChild(el); return w; };
  var tw = wrap(h1, 'fd-t'), lw = wrap(lead, 'fd-l'), sal = document.createElement('p'), sl = document.createElement('p');
  sal.className = 'hx-title'; sl.className = 'hx-lead';
  sal.innerHTML = ENERO ? '<span class="ln"><span>Feliz</span></span> <span class="ln"><span>año nuevo</span></span>' : '<span class="ln"><span>Gracias</span></span> <span class="ln"><span>por este año</span></span>';
  sl.textContent = ENERO ? 'Gracias por seguir eligiéndonos. Arrancamos el año con todo lo que necesitás para tu instalación.' : 'Por elegirnos y acompañarnos en 2026. Nos vemos en 2027, con más energía que nunca.';
  tw.appendChild(sal); lw.appendChild(sl);
  var set = function(n, up){ h1.classList.toggle('off', n !== 1); sal.classList.toggle('off', n !== 0); lead.classList.toggle('off', n !== 1); sl.classList.toggle('off', n === 1); h1.classList.toggle('up', !!up); sal.classList.toggle('up', !!up); };
  set(0);

  var sc = document.createElement('div'); sc.className = 'lo-sc'; sc.setAttribute('aria-hidden', 'true');
  var img = function(n, c){ return '<img class="' + c + '" src="img/portada/local-' + n + '-m.webp" srcset="img/portada/local-' + n + '-m.webp 1000w, img/portada/local-' + n + '.webp 1800w" sizes="(max-width:900px) 112vw, 64vw" width="1800" height="1200" alt="" decoding="async">'; };
  sc.innerHTML = '<div class="lo-sky"></div><canvas class="lo-f"></canvas><div class="lo-st"><div class="lo-fl">' + img('central-off', 'of s') + img('central-on', 'on') + img('express-off', 'of') + img('express-on', 'on') + '</div><p class="lo-ca"></p></div>';
  hx.insertBefore(sc, hx.firstChild);
  var cv = sc.querySelector('canvas'), stg = sc.querySelector('.lo-st'), I = sc.querySelectorAll('img'), ca = sc.querySelector('.lo-ca'), TX = ['<b>Casa central</b> · Marcial Candioti 2906', '<b>Casa Edel Express</b> · Av. Aristóbulo del Valle 5837'], cur = 0;
  ca.innerHTML = TX[0];
  var on = function(k){ I[k * 2 + 1].classList.remove('x'); I[k * 2 + 1].classList.add('s'); hx.classList.remove('corte'); };
  if (REDUCE){ on(0); return; }
  hx.classList.add('corte');

  var F = window.CEF(cv, { q: mob ? .7 : 1 });
  var KIND = [ { k: 'peonia', c: 'oro', pistilo: 1 }, { k: 'sauce', c: 'oro' }, { k: 'peonia', c: 'rojo', c2: 'crema' }, { k: 'peonia', c: 'azul', c2: 'crema', pistilo: 1 }, { k: 'sauce', c: 'crema' } ], ki = 0, alt = 0;
  var pick = function(){ var o = {}, s = KIND[ki++ % KIND.length]; for (var i in s) o[i] = s[i]; o.r = (mob ? F.w * .31 : Math.min(F.w, 1600) * .12) * (.8 + Math.random() * .5); return o; };
  /* por detrás del techo: se ven asomar arriba del local */
  var spot = function(){ alt = (alt + 1) % 3; var b = stg.getBoundingClientRect(), c = cv.getBoundingClientRect(), x = b.left - c.left, y = b.top - c.top; return [x + b.width * (alt === 0 ? .18 : alt === 1 ? .5 : .82) + b.width * (Math.random() - .5) * .16, Math.max(F.h * .1, y + b.height * (mob ? .1 : .12) + Math.random() * b.height * .14)]; };
  var fire = function(){ var p = spot(); F.rocket(p[0], p[1], pick()); };
  var nextF = 2, salvo = 2, wait = 0, job = null;
  /* corte de luz: parpadea y se apaga, a oscuras cambia el local, y vuelve la luz con una salva */
  var corte = function(mid){
    var a = cur, b = 1 - cur; I[a * 2 + 1].classList.remove('s'); I[a * 2 + 1].classList.add('x'); nextF = 9;
    job = [[.42, function(){ hx.classList.add('corte'); }], [.62, function(){ I[a * 2].classList.remove('s'); I[b * 2].classList.add('s'); if (mid) mid(); }], [.62, function(){ ca.innerHTML = TX[b]; I[a * 2 + 1].classList.remove('x'); on(b); cur = b; }], [.5, function(){ salvo = 3; nextF = 0; }]]; wait = job[0][0];
  };
  var sm = null, box = null, prep = function(){
    var a = tw.getBoundingClientRect(), b = cv.getBoundingClientRect(), cs = getComputedStyle(h1.querySelector('.ln > span') || h1), w = mob ? F.w - 40 : Math.max(a.width, 480), h = a.height * 1.06; box = { x: a.left - b.left, y: a.top - b.top - h * .03, w: w, h: h };
    sm = F.sample(w, h, function(c){ c.textAlign = 'left'; c.fillStyle = '#fff'; var put = function(tx, mw, cap, base){ c.font = '700 100px ' + cs.fontFamily; var m = c.measureText(tx), k = Math.min(mw / m.width, cap / m.actualBoundingBoxAscent); c.font = '700 ' + (100 * k).toFixed(1) + 'px ' + cs.fontFamily; c.fillText(tx, 2, base); }; put('Feliz', w * .6, h * .26, h * .29); put('2027', w * .96, h * .58, h * .95); }, mob ? 1000 : 2000);
  };
  var t = 0, st = 0, plan = function(dt){
    t += dt; nextF -= dt; if (job){ wait -= dt; if (wait <= 0){ job.shift()[1](); if (job.length) wait = job[0][0]; else job = null; } }
    if (nextF <= 0 && st !== 1){ fire(); if (salvo > 0){ salvo--; nextF = .3; } else nextF = 1.5 + Math.random() * 1.2; }
    if (st === 0 && t > 6.4){ st = 1; t = 0; prep(); var x = box.x + box.w * .48, y = box.y + box.h * .5; F.rocket(x, y, { up: .95 }, function(){ st = 2; t = 0; nextF = 1.6; salvo = 2; set(-1, true); F.write(sm, box.x, box.y, x, y, { r: mob ? F.w * .42 : Math.min(300, F.h * .44) }); }); }
    else if (st === 2 && t > 5.4){ st = 3; t = 0; F.release(); corte(function(){ set(1); st = 4; t = 0; }); }
    else if (st === 4 && t > 8.4){ st = 5; t = 0; corte(function(){ set(0); st = 0; t = -.6; }); }
  };
  var vis = true, going = false, raf = 0, last = 0;
  var frame = function(now){ raf = 0; if (!vis || document.hidden || !going) return; var dt = (now - last) / 1000; last = now; if (dt > .25) dt = .016; plan(Math.min(dt, .05)); F.step(dt); raf = requestAnimationFrame(frame); };
  var go = function(){ if (!raf){ last = performance.now(); raf = requestAnimationFrame(frame); } };
  var start = function(){ if (going) return; going = true; F.size(); var im = I[1], ok = function(){ setTimeout(function(){ on(0); }, 350); }; if (im.complete && im.naturalWidth) ok(); else { im.addEventListener('load', ok, { once: true }); im.addEventListener('error', ok, { once: true }); } go(); };
  if (root.classList.contains('intro-on')){ var mo = new MutationObserver(function(){ if (!root.classList.contains('intro-on')){ mo.disconnect(); start(); } }); mo.observe(root, { attributes: true, attributeFilter: ['class'] }); setTimeout(start, 9500); } else start();
  new IntersectionObserver(function(e){ vis = e[0].isIntersecting; if (vis) go(); }).observe(hx);
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) go(); });
  addEventListener('scroll', function(){ if (vis) stg.style.transform = 'translate3d(0,' + (scrollY * .12).toFixed(1) + 'px,0)'; }, { passive: true });
  var rz, w0 = innerWidth; addEventListener('resize', function(){ clearTimeout(rz); rz = setTimeout(function(){ if (innerWidth === w0 && mob) return; w0 = innerWidth; mob = innerWidth < 900; F.clear(); F.size(); if (st === 1) st = 0; }, 200); });
  hx.addEventListener('click', function(e){ if (e.target.closest('a,button')) return; var b = cv.getBoundingClientRect(); F.rocket(e.clientX - b.left, e.clientY - b.top, pick()); });
  window.__fd = { F: F, get st(){ return st; }, get t(){ return t; }, get cur(){ return cur; } };
})();
