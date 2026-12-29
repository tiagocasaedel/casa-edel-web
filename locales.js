/* Portada de fin de año (28/12/2026): los dos locales de Casa Edel de noche, cada uno en su calle, en 3D (renders propios, tools/locales/).
   Solo entre el 26/12 y el 10/1 (fin-on.js). Primero la central; se corta la luz y, cuando vuelve, está el Express. Mensajes y fuegos como en fin-de-ano.js. */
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
  /* cada local tiene dos renders iguales, con la luz cortada (0) y prendido (1) */
  var img = function(l, n){ var u = 'img/portada/local-' + l + '-'; return '<picture><source media="(max-width:900px)" srcset="' + u + 'm' + n + '.webp"><img class="n' + n + '" src="' + u + 'd' + n + '.webp" alt="" decoding="async"></picture>'; };
  sc.innerHTML = '<div class="lo-sky"></div><canvas class="lo-f"></canvas><div class="lo-st"><div class="lo-es s">' + img('central', 0) + img('central', 1) + '</div><div class="lo-es">' + img('express', 0) + img('express', 1) + '</div><i class="lo-ov"></i></div><p class="lo-ca"></p><canvas class="lo-t"></canvas>';
  hx.insertBefore(sc, hx.firstChild);
  var cv = sc.querySelector('.lo-f'), stg = sc.querySelector('.lo-st'), ES = sc.querySelectorAll('.lo-es'), I = sc.querySelectorAll('img'), ca = sc.querySelector('.lo-ca'), cur = 0, TX = ['<b>Casa central</b>Marcial Candioti 2906', '<b>Casa Edel Express</b>Av. Aristóbulo del Valle 5837'];
  var luz = function(k, si){ var e = ES[k].querySelector('.n1'); e.classList.remove(si ? 'x' : 'l'); e.classList.add(si ? 'l' : 'x'); hx.classList.toggle('corte', !si); if (si) ca.innerHTML = TX[k]; };
  /* el acercamiento de cámara arranca de nuevo con cada local */
  var pasa = function(k){ ES[cur].classList.remove('s'); ES[k].querySelector('.n1').classList.remove('l', 'x'); ES[k].classList.add('s'); cur = k; };
  if (REDUCE){ luz(0, true); return; }
  hx.classList.add('corte');

  var F = window.CEF(cv, { q: mob ? .7 : 1 }), T = window.CEF(sc.querySelector('.lo-t'), { q: mob ? .7 : 1 });   /* F por detrás de los edificios; T adelante, para lo que se escribe */
  var KIND = [ { k: 'peonia', c: 'oro', pistilo: 1 }, { k: 'sauce', c: 'oro' }, { k: 'peonia', c: 'rojo', c2: 'crema' }, { k: 'peonia', c: 'azul', c2: 'crema', pistilo: 1 }, { k: 'sauce', c: 'crema' } ], ki = 0, alt = 0;
  var pick = function(){ var o = {}, s = KIND[ki++ % KIND.length]; for (var i in s) o[i] = s[i]; o.r = (mob ? F.w * .3 : Math.min(F.w, 1600) * .12) * (.8 + Math.random() * .5); return o; };
  /* por detrás de los techos */
  var spot = function(){ alt = (alt + 1) % 3; var b = stg.getBoundingClientRect(), c = cv.getBoundingClientRect(); return [F.w * (mob ? [.2, .5, .82] : cur ? [.42, .77, .92] : [.57, .69, .8])[alt] + F.w * (Math.random() - .5) * .1, Math.max(F.h * .1, b.top - c.top + b.height * (mob ? .2 : .2) + (Math.random() - .5) * b.height * .16)]; };
  var fire = function(){ var p = spot(); F.rocket(p[0], p[1], pick()); };
  var nextF = 9, salvo = 0, wait = 0, job = null;
  var prende = function(k){ return [[.05, function(){ luz(k, true); }], [.75, function(){ salvo = 3; nextF = 0; }]]; };
  /* corte de luz: parpadea, queda a oscuras, y a oscuras cambia el local */
  var corte = function(mid){ var k = 1 - cur; luz(cur, false); nextF = 9; job = [[.62, function(){ pasa(k); }], [.45, mid]].concat(prende(k)); wait = job[0][0]; };
  var sm = null, box = null, prep = function(){
    var a = tw.getBoundingClientRect(), b = cv.getBoundingClientRect(), cs = getComputedStyle(h1.querySelector('.ln > span') || h1), w = mob ? F.w - 40 : Math.max(a.width, 480), h = a.height * 1.06; box = { x: a.left - b.left, y: a.top - b.top - h * .03, w: w, h: h };
    sm = T.sample(w, h, function(c){ c.textAlign = 'left'; c.fillStyle = '#fff'; var put = function(tx, mw, cap, base){ c.font = '700 100px ' + cs.fontFamily; var m = c.measureText(tx), k = Math.min(mw / m.width, cap / m.actualBoundingBoxAscent); c.font = '700 ' + (100 * k).toFixed(1) + 'px ' + cs.fontFamily; c.fillText(tx, 2, base); }; put('Feliz', w * .6, h * .26, h * .29); put('2027', w * .96, h * .58, h * .95); }, mob ? 1000 : 2000);
  };
  var t = 0, st = 0, plan = function(dt){
    t += dt; nextF -= dt; if (job){ wait -= dt; if (wait <= 0){ job.shift()[1](); if (job.length) wait = job[0][0]; else job = null; } }
    if (nextF <= 0 && st !== 1){ fire(); if (salvo > 0){ salvo--; nextF = .3; } else nextF = 1.5 + Math.random() * 1.2; }
    if (st === 0 && t > 6.4){ st = 1; t = 0; prep(); var x = box.x + box.w * .48, y = box.y + box.h * .5; T.rocket(x, y, { up: .95 }, function(){ st = 2; t = 0; nextF = 1.6; salvo = 2; set(-1, true); T.write(sm, box.x, box.y, x, y, { r: mob ? F.w * .42 : Math.min(300, F.h * .44) }); }); }
    else if (st === 2 && t > 5.4){ st = 3; t = 0; T.release(); corte(function(){ set(1); st = 4; t = 0; }); }
    else if (st === 4 && t > 8.4){ st = 5; t = 0; corte(function(){ set(0); st = 0; t = -.6; }); }
  };
  var vis = true, going = false, raf = 0, last = 0;
  var frame = function(now){ raf = 0; if (!vis || document.hidden || !going) return; var dt = (now - last) / 1000; last = now; if (dt > .25) dt = .016; plan(Math.min(dt, .05)); F.step(dt); if (T.busy || T.on){ T.on = T.busy; T.step(dt); } raf = requestAnimationFrame(frame); };
  var go = function(){ if (!raf){ last = performance.now(); raf = requestAnimationFrame(frame); } };
  var start = function(){ if (going) return; going = true; F.size(); T.size(); var n = 0, ok = function(){ if (++n === 4){ job = prende(0); wait = .45; nextF = 9; } }; [].forEach.call(I, function(m){ if (m.complete && m.naturalWidth) ok(); else { m.addEventListener('load', ok, { once: true }); m.addEventListener('error', ok, { once: true }); } }); go(); };
  if (root.classList.contains('intro-on')){ var mo = new MutationObserver(function(){ if (!root.classList.contains('intro-on')){ mo.disconnect(); start(); } }); mo.observe(root, { attributes: true, attributeFilter: ['class'] }); setTimeout(start, 9500); } else start();
  new IntersectionObserver(function(e){ vis = e[0].isIntersecting; if (vis) go(); }).observe(hx);
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) go(); });
  addEventListener('scroll', function(){ if (vis) stg.style.transform = 'translate3d(0,' + (scrollY * .1).toFixed(1) + 'px,0)'; }, { passive: true });
  var rz, w0 = innerWidth; addEventListener('resize', function(){ clearTimeout(rz); rz = setTimeout(function(){ if (innerWidth === w0 && mob) return; w0 = innerWidth; mob = innerWidth < 900; F.clear(); F.size(); T.clear(); T.size(); if (st === 1) st = 0; }, 200); });
  hx.addEventListener('click', function(e){ if (e.target.closest('a,button')) return; var b = cv.getBoundingClientRect(); F.rocket(e.clientX - b.left, e.clientY - b.top, pick()); });
  window.__fd = { F: F, get st(){ return st; }, get t(){ return t; }, get cur(){ return cur; } };
})();
