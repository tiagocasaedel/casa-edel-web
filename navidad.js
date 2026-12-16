/* Portada de Navidad: del 1 de diciembre al 6 de enero el arbolito, con luces que se prenden y apagan,
   reemplaza la portada común. Después vuelve sola la de siempre. Para sacarlo antes: borrar del HTML las líneas de navidad*.css/js. */
(function(){
  if (!document.documentElement.hasAttribute('data-nav')) return;
  const hero = document.getElementById('portada'); if (!hero) return;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const mark = document.querySelector('header .mark'); if (mark && !mark.querySelector('.nav-hat')) mark.insertAdjacentHTML('beforeend', '<svg class="nav-hat" viewBox="0 0 100 78" aria-hidden="true"><defs><linearGradient id="nvtR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5247"/><stop offset=".55" stop-color="#d8261c"/><stop offset="1" stop-color="#9c130d"/></linearGradient><linearGradient id="nvtW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d9e2ef"/></linearGradient></defs><path d="M14 58C16 36 30 16 52 14c8-.7 14 3 18 9l-9 4c-4-3-8-3-11 0 9 8 16 19 19 31z" fill="url(#nvtR)"/><path d="M22 54c4-17 13-29 26-33" fill="none" stroke="#ff8a80" stroke-width="2.4" stroke-linecap="round" opacity=".55"/><path d="M60 26c6-6 16-6 22 2 4 6 5 13 4 20l-9-1c0-7-2-12-7-14z" fill="url(#nvtR)"/><circle cx="82" cy="52" r="9.5" fill="url(#nvtW)"/><circle cx="79" cy="49" r="3" fill="#fff"/><path d="M8 60c0-6 5-9 10-8 3-4 9-4 12-1 4-3 10-3 13 0 4-3 10-2 13 1 4-2 10-1 13 2 6 0 9 5 7 10-1 5-6 7-10 5-3 3-9 3-12 0-4 3-10 3-13 0-4 3-10 3-13 0-4 3-10 2-13-1-5 0-8-4-7-8z" fill="url(#nvtW)"/></svg>');
  const sec = document.createElement('section'); sec.className = 'nvh'; sec.id = 'navidad'; sec.setAttribute('aria-labelledby', 'nvhT');
  sec.innerHTML = '<div class="nvh-in"><div class="nvh-tx">' +
    '<h1 class="nvh-t" id="nvhT"><span>Materiales</span> <span class="l">eléctricos</span></h1>' +
    '<p class="nvh-p">Todo para la instalación: cables, protecciones, iluminación y herramientas. Elegís en la web y te lo preparamos.</p>' +
    '<div class="nvh-acts"><a class="nvh-b" href="#catalogo" data-goto>Ver catálogo<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>' +
    '<a class="nvh-b nvh-w" href="https://wa.me/5493425956706" target="_blank" rel="noopener">Pedir por WhatsApp</a></div></div>' +
    '<div class="nvh-tree"><img class="nvh-ph nvh-rug" src="navidad/alfombra.webp" alt="" width="640" height="800" decoding="async"><img class="nvh-ph nvh-sh" src="navidad/sombras.webp" alt="" width="640" height="800" decoding="async">' +
    '<img class="nvh-ph" src="navidad/arbol.webp" alt="Arbolito de Navidad con las luces encendidas y regalos al pie" width="640" height="800" decoding="async">' +
    [0, 1, 2, 3].map(k => '<img class="nvh-l" src="navidad/luces-' + k + '.webp" alt="" width="640" height="800" decoding="async">').join('') +
    [[15.31, 80.0, 18.91, 14.88], [65.94, 76.62, 16.41, 17.75], [34.53, 85.62, 14.37, 11.38], [52.81, 84.5, 15.0, 13.0], [5.16, 76.62, 14.22, 14.12], [80.78, 79.75, 15.31, 10.88], [44.06, 90.75, 12.03, 9.12]].map((g, i) => '<img class="nvh-g" src="navidad/regalo-' + i + '.webp" alt="" style="left:' + g[0] + '%;top:' + g[1] + '%;width:' + g[2] + '%;height:' + g[3] + '%" decoding="async">').join('') + '</div></div>';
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
  /* los regalos caen de a uno y quedan al pie del árbol; cuando apoyan aparece su sombra */
  const GF = Array.from(tree.querySelectorAll('.nvh-g')), SH = tree.querySelector('.nvh-sh'), ORD = [4, 5, 0, 1, 2, 3, 6]; let fell = false;
  function gifts(){ if (fell) return; fell = true; const H = tree.clientHeight;
    ORD.forEach((gi, n) => { const g = GF[gi], top = parseFloat(g.style.top) / 100 * H, d = 700 + n * 330, r = (n % 2 ? 1 : -1) * (18 + n * 4);
      g.animate([{ opacity: 0, transform: 'translateY(' + (-top - H * .25) + 'px) rotate(' + r + 'deg)', easing: 'cubic-bezier(.45,0,.9,.5)' }, { opacity: 1, offset: .08 },
        { opacity: 1, transform: 'translateY(0) rotate(0deg) scale(1.06,.9)', offset: .62, easing: 'cubic-bezier(.2,.7,.4,1)' }, { opacity: 1, transform: 'translateY(' + (-H * .028) + 'px) rotate(' + (-r * .12) + 'deg)', offset: .78, easing: 'cubic-bezier(.5,0,.8,.5)' },
        { opacity: 1, transform: 'none' }], { duration: 950, delay: d, fill: 'both' }); });
    SH.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 2200, delay: 1300, fill: 'both', easing: 'ease-out' }); }
  if (still){ GF.forEach(g => g.style.opacity = 1); SH.style.opacity = 1; }
  else if ('IntersectionObserver' in window){ const go = new IntersectionObserver(e => { if (e[0].isIntersecting){ go.disconnect(); const de = document.documentElement; if (de.classList.contains('intro-on')){ const mo = new MutationObserver(() => { if (!de.classList.contains('intro-on')){ mo.disconnect(); gifts(); } }); mo.observe(de, { attributes: true, attributeFilter: ['class'] }); setTimeout(gifts, 14000); } else gifts(); } }, { threshold: .3 }); go.observe(tree); }
  else gifts();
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
