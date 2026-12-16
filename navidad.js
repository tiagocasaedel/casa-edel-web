/* Portada de Navidad: del 1 de diciembre al 6 de enero el arbolito, con luces que se prenden y apagan,
   reemplaza la portada común. Después vuelve sola la de siempre. Para sacarlo antes: borrar del HTML las líneas de navidad*.css/js. */
(function(){
  if (!document.documentElement.hasAttribute('data-nav')) return;
  const hero = document.getElementById('portada'); if (!hero) return;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const sec = document.createElement('section'); sec.className = 'nvh'; sec.id = 'navidad'; sec.setAttribute('aria-labelledby', 'nvhT');
  sec.innerHTML = '<div class="nvh-in"><div class="nvh-tx"><p class="nvh-k"><i aria-hidden="true"></i>Electricidad Casa Edel · Santa Fe</p>' +
    '<h1 class="nvh-t" id="nvhT"><span>Materiales</span> <span class="l">eléctricos</span></h1>' +
    '<p class="nvh-p">Todo para la instalación: cables, protecciones, iluminación y herramientas. Elegís en la web y te lo preparamos.</p>' +
    '<div class="nvh-acts"><a class="nvh-b" href="#catalogo" data-goto>Ver catálogo<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>' +
    '<a class="nvh-b nvh-w" href="https://wa.me/5493425956706" target="_blank" rel="noopener">Pedir por WhatsApp</a></div></div>' +
    '<div class="nvh-tree"><img class="nvh-ph" src="navidad/arbol.webp" alt="Arbolito de Navidad con las luces encendidas" width="640" height="800" decoding="async">' +
    [0, 1, 2, 3].map(k => '<img class="nvh-l" src="navidad/luces-' + k + '.webp" alt="" width="640" height="800" decoding="async">').join('') + '</div></div>';
  hero.parentNode.insertBefore(sec, hero);
  /* detalles: destellos suaves en el fondo de la portada y un saludo en el pie */
  { let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; let o = '';
    for (let i = 0; i < 14; i++){ const x = 3 + rnd() * 94, y = 6 + rnd() * 84, z = 8 + rnd() * 12; if (x > 6 && x < 46 && y > 22 && y < 82) continue;
      o += '<svg class="nvh-sp" viewBox="0 0 24 24" style="left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%;width:' + z.toFixed(0) + 'px;animation-delay:' + (-rnd() * 6).toFixed(1) + 's" aria-hidden="true"><path d="M12 0l1.9 10.1L24 12l-10.1 1.9L12 24l-1.9-10.1L0 12l10.100-1.900z" fill="#ffe2a6"/></svg>'; }
    sec.insertAdjacentHTML('afterbegin', '<div class="nvh-sps" aria-hidden="true">' + o.replace(/10\.100-1\.900/g, '10.1-1.9') + '</div>'); }
  const fp = document.getElementById('staffLinks'); if (fp && fp.parentNode && !document.querySelector('.nvh-foot')){ const g = document.createElement('p'); g.className = 'nvh-foot'; g.textContent = 'Felices fiestas de parte de todo el equipo de Casa Edel.'; fp.parentNode.parentNode.insertBefore(g, fp.parentNode); }
  /* luces: cuatro tandas de lamparitas (cada una es una capa de luz real del mismo render) que se prenden y apagan */
  const tree = sec.querySelector('.nvh-tree'), L = Array.from(tree.querySelectorAll('.nvh-l'));
  const SEQ = [ () => 1, (k, t) => .5 + .5 * Math.sin(t * 1.9 + (k % 2) * Math.PI), (k, t) => { const v = Math.sin(t * 1.7 - k * 1.57); return v > 0 ? v : 0; }, (k, t) => .55 + .45 * Math.sin(t * 2.3 + k * 2.1) ], DUR = 8, FADE = 1.4;
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v; let t0 = 0, raf = 0, vis = true;
  function frame(now){ raf = 0; if (!vis || document.hidden) return; if (!t0) t0 = now; const t = (now - t0) / 1000 - .5, n = Math.max(0, Math.floor(t / DUR)), f = cl((t - n * DUR) / FADE);
    L.forEach((el, k) => { let v = SEQ[n % 4](k, t); if (f < 1 && n > 0) v = SEQ[(n - 1) % 4](k, t) * (1 - f) + v * f; el.style.opacity = (cl((t - k * .35) / .8) * (.06 + .94 * v)).toFixed(3); });
    raf = requestAnimationFrame(frame); }
  function sync(){ if (vis && !document.hidden && !raf) raf = requestAnimationFrame(frame); }
  if (still) L.forEach(el => el.style.opacity = 1);
  else { if ('IntersectionObserver' in window) new IntersectionObserver(e => { vis = e[0].isIntersecting; sync(); }).observe(tree); document.addEventListener('visibilitychange', sync); sync(); }
  /* nieve: copitos livianos en tres planos, con un viento que va y viene */
  if (!still){ const cv = document.createElement('canvas'); cv.className = 'nvh-snow'; cv.setAttribute('aria-hidden', 'true'); sec.insertBefore(cv, sec.firstChild);
    const cx = cv.getContext('2d'); let w = 0, h = 0, fl = [], run = false, last = 0, tt = 0, sv = true, rt;
    const spr = [1, 2, 3].map(z => { const s = document.createElement('canvas'), r = z * 1.3 + 1; s.width = s.height = r * 4; const c = s.getContext('2d'), g = c.createRadialGradient(r * 2, r * 2, 0, r * 2, r * 2, r * 2);
      g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.45, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, r * 4, r * 4); return s; });
    const mk = any => { const z = Math.random() < .5 ? 0 : Math.random() < .7 ? 1 : 2; return { x: Math.random() * w, y: any ? Math.random() * h : -10, z, v: 14 + z * 18 + Math.random() * 12, a: Math.random() * 6.28, f: .5 + Math.random() * .9, o: .3 + z * .2 + Math.random() * .2 }; };
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); w = sec.clientWidth; h = sec.clientHeight; cv.width = w * d; cv.height = h * d; cx.setTransform(d, 0, 0, d, 0, 0); const N = Math.round(Math.min(130, w * h / 9000)); fl = []; for (let i = 0; i < N; i++) fl.push(mk(true)); };
    const tick = t => { if (!run) return; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; tt += dt; cx.clearRect(0, 0, w, h); const wind = Math.sin(tt * .17) * 14 + Math.sin(tt * .6) * 4;
      for (let i = 0; i < fl.length; i++){ const p = fl[i]; p.y += p.v * dt; p.a += p.f * dt; p.x += (Math.sin(p.a) * (7 + p.z * 5) + wind * (.4 + p.z * .4)) * dt;
        if (p.y > h + 10){ fl[i] = mk(false); continue; } if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
        const s = spr[p.z]; cx.globalAlpha = p.o * Math.min(1, (h - p.y) / 120 + .15); cx.drawImage(s, p.x - s.width / 2, p.y - s.height / 2); }
      requestAnimationFrame(tick); };
    const sy = () => { const on = sv && !document.hidden; if (on && !run){ run = true; last = performance.now(); requestAnimationFrame(tick); } else if (!on) run = false; };
    size(); addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 250); });
    if ('IntersectionObserver' in window) new IntersectionObserver(e => { sv = e[0].isIntersecting; sy(); }).observe(sec);
    document.addEventListener('visibilitychange', sy); sy(); }
})();
