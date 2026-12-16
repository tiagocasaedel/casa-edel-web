/* Navidad (1 dic – 6 ene): la portada de siempre, con regalos y bolitas flotando entre los productos (se mueven al bajar,
   igual que el cable, la pinza y los demás) y un poco de nieve. Después del 6 de enero no hace nada.
   Para sacarlo antes: borrar del HTML las líneas de navidad*.css/js. */
(function(){
  if (!document.documentElement.hasAttribute('data-nav')) return;
  const hx = document.getElementById('portada'); if (!hx) return;
  const root = document.documentElement, REDUCE = matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* nombre, tamaño y lugar en compu y en celular (los "d" solo en pantallas grandes); f = cuánto se corre al bajar */
  const IT = [
    { n: 'regalo-rojo',  css: '--w:13vw;--r:-1%;--t:43%;--rot:6deg;--mw:25vw;--ml:37%;--mb:-3%',                    f: .27 },
    { n: 'regalo-crema', css: '--w:11vw;--l:1%;--t:47%;--rot:-8deg',                                                  f: .18, d: 1 },
    { n: 'bola-roja',    css: '--w:8vw;--l:36%;--t:-9%;--bl:.6px;--mw:19vw;--ml:38%;--mt:-3%',                      f: .5 },
    { n: 'regalo-verde', css: '--w:9vw;--l:30%;--b:-10%;--rot:10deg;--bl:1px;--o:.88',                               f: .34, d: 1 },
    { n: 'bola-oro',     css: '--w:6.5vw;--r:35%;--t:-12%;--bl:1.4px;--o:.8',                                        f: .42, d: 1 }
  ];
  const row = document.createElement('div'); row.className = 'vt-row nvf'; row.setAttribute('aria-hidden', 'true');
  row.innerHTML = IT.map((it, k) => '<span class="vt-i' + (it.d ? ' d' : '') + '" style="--k:' + (k + 6) + ';' + it.css + ';--d:' + (6.4 + (k * 1.7) % 3).toFixed(1) + 's;--dl:-' + (k * 1.3 + .6).toFixed(1) + 's">' +
    '<img src="img/navidad/' + it.n + '.webp" width="600" height="750" alt="" decoding="async"></span>').join('');
  hx.appendChild(row);
  const els = Array.from(row.querySelectorAll('.vt-i'));
  const show = () => requestAnimationFrame(() => row.classList.add('in'));
  if (root.classList.contains('intro-on')){ const mo = new MutationObserver(() => { if (!root.classList.contains('intro-on')){ mo.disconnect(); show(); } }); mo.observe(root, { attributes: true, attributeFilter: ['class'] }); setTimeout(show, 9000); } else show();
  if (REDUCE) return;
  // al bajar, cada cosa se corre a su velocidad y con un poco de retraso
  let y = scrollY, loop = 0, vis = true;
  const frame = () => { y += (scrollY - y) * .09; els.forEach((el, k) => { el.style.transform = 'translate3d(0,' + (-y * IT[k].f).toFixed(1) + 'px,0)'; }); loop = (vis && Math.abs(scrollY - y) > .3) ? requestAnimationFrame(frame) : 0; };
  addEventListener('scroll', () => { if (vis && !loop) loop = requestAnimationFrame(frame); }, { passive: true });

  /* nieve: copitos livianos en tres planos, con un viento que va y viene */
  if (getComputedStyle(hx).position === 'static') hx.style.position = 'relative';
  const cv = document.createElement('canvas'); cv.className = 'nav-snow'; cv.setAttribute('aria-hidden', 'true'); hx.appendChild(cv);
  const cx = cv.getContext('2d'); let w = 0, h = 0, fl = [], run = false, last = 0, tt = 0, rt;
  const spr = [1, 2, 3].map(z => { const s = document.createElement('canvas'), r = z * 1.3 + 1; s.width = s.height = r * 4; const c = s.getContext('2d'), g = c.createRadialGradient(r * 2, r * 2, 0, r * 2, r * 2, r * 2);
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.45, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, r * 4, r * 4); return s; });
  const mk = any => { const z = Math.random() < .5 ? 0 : Math.random() < .7 ? 1 : 2; return { x: Math.random() * w, y: any ? Math.random() * h : -10, z, v: 14 + z * 18 + Math.random() * 12, a: Math.random() * 6.28, f: .5 + Math.random() * .9, o: .28 + z * .2 + Math.random() * .2 }; };
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); w = hx.clientWidth; h = hx.clientHeight; cv.width = w * d; cv.height = h * d; cx.setTransform(d, 0, 0, d, 0, 0); const N = Math.round(Math.min(110, w * h / 11000)); fl = []; for (let i = 0; i < N; i++) fl.push(mk(true)); };
  const tick = t => { if (!run) return; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; tt += dt; cx.clearRect(0, 0, w, h); const wind = Math.sin(tt * .17) * 14 + Math.sin(tt * .6) * 4;
    for (let i = 0; i < fl.length; i++){ const p = fl[i]; p.y += p.v * dt; p.a += p.f * dt; p.x += (Math.sin(p.a) * (7 + p.z * 5) + wind * (.4 + p.z * .4)) * dt;
      if (p.y > h + 10){ fl[i] = mk(false); continue; } if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
      const s = spr[p.z]; cx.globalAlpha = p.o * Math.min(1, (h - p.y) / 120 + .15); cx.drawImage(s, p.x - s.width / 2, p.y - s.height / 2); }
    requestAnimationFrame(tick); };
  const sy = () => { const on = vis && !document.hidden; if (on && !run){ run = true; last = performance.now(); requestAnimationFrame(tick); } else if (!on) run = false; };
  size(); addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 250); });
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { vis = e[0].isIntersecting; sy(); if (vis && !loop) loop = requestAnimationFrame(frame); }).observe(hx);
  document.addEventListener('visibilitychange', sy); sy();
})();
