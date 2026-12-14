/* Toques navideños: gorrito en el logo, nieve con profundidad y guirnalda de luces en la portada.
   Se muestra del 1 de diciembre al 6 de enero. Para sacarlo antes: borrar del HTML las líneas de navidad.css y navidad.js. */
(function(){
  const d = new Date(), mo = d.getMonth();
  if (!(mo === 11 || (mo === 0 && d.getDate() <= 6))) return;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* gorrito */
  const mark = document.querySelector('header .mark');
  if (mark){
    mark.insertAdjacentHTML('beforeend', '<svg class="nav-hat" viewBox="0 0 100 78" aria-hidden="true"><defs>' +
      '<linearGradient id="nvR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5247"/><stop offset=".55" stop-color="#d8261c"/><stop offset="1" stop-color="#9c130d"/></linearGradient>' +
      '<linearGradient id="nvW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d9e2ef"/></linearGradient></defs>' +
      '<path d="M14 58C16 36 30 16 52 14c8-.7 14 3 18 9l-9 4c-4-3-8-3-11 0 9 8 16 19 19 31z" fill="url(#nvR)"/>' +
      '<path d="M22 54c4-17 13-29 26-33" fill="none" stroke="#ff8a80" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>' +
      '<g class="tip"><path d="M60 26c6-6 16-6 22 2 4 6 5 13 4 20l-9-1c0-7-2-12-7-14z" fill="url(#nvR)"/>' +
      '<circle cx="82" cy="52" r="9.5" fill="url(#nvW)"/><circle cx="79" cy="49" r="3" fill="#fff"/></g>' +
      '<path d="M8 60c0-6 5-9 10-8 3-4 9-4 12-1 4-3 10-3 13 0 4-3 10-2 13 1 4-2 10-1 13 2 6 0 9 5 7 10-1 5-6 7-10 5-3 3-9 3-12 0-4 3-10 3-13 0-4 3-10 3-13 0-4 3-10 2-13-1-5 0-8-4-7-8z" fill="url(#nvW)"/>' +
      '</svg>');
  }

  const hero = document.getElementById('portada');
  if (!hero) return;
  if (getComputedStyle(hero).position === 'static') hero.style.position = 'relative';

  /* arbolito 3D al principio de la página: texto de un lado, árbol del otro */
  const sec = document.createElement('section'); sec.className = 'nv3'; sec.id = 'navidad'; sec.setAttribute('aria-label', 'Navidad en Casa Edel');
  sec.innerHTML = '<div class="nv3-in"><div class="nv3-tx"><p class="nv3-k">Navidad en Casa Edel</p><h2 class="nv3-t">El arbolito lo armamos <em>nosotros</em></h2>' +
    '<p class="nv3-p">Térmicas, cables, focos y herramientas: todo lo que ves colgado está en el catálogo. Elegí en la web y te lo preparamos.</p>' +
    '<a class="nv3-b" href="#catalogo" data-goto>Ver catálogo</a></div>' +
    '<div class="nv3-tree"><img class="nv3-ph" src="navidad/pino.webp" alt="Arbolito de Navidad armado con productos de Casa Edel" width="560" height="700" decoding="async"><span class="nv3-hint" hidden>Arrastralo para girarlo</span></div></div>';
  hero.parentNode.insertBefore(sec, hero);
  const tree = sec.querySelector('.nv3-tree'), nc = navigator.connection || {};
  let gl = false; try { const c = document.createElement('canvas'); gl = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) {}
  if (gl && !still && !nc.saveData && !/(^|-)2g$/.test(nc.effectiveType || '') && !(navigator.deviceMemory && navigator.deviceMemory < 3)){
    const go = () => import('./navidad/pino3d.js').then(m => { const api = m.start(tree, () => { tree.classList.add('live'); const hn = tree.querySelector('.nv3-hint'); hn.hidden = false; setTimeout(() => hn.classList.add('out'), 9000); }); window.__pino = api; }).catch(() => {});
    if (document.readyState === 'complete') setTimeout(go, 300); else addEventListener('load', () => setTimeout(go, 300));
  }

  /* nieve apoyada sobre los botones rojos */
  const cap = '<span class="nav-cap" aria-hidden="true"><svg viewBox="0 0 120 13" preserveAspectRatio="none"><path d="M2 11C1 6 6 4 10 6c3-5 12-6 17-2 5-4 14-4 19 0 6-4 15-3 20 1 5-4 14-4 19 0 5-4 13-3 17 1 5-2 12 0 14 5 1 3-1 4-4 2-4 2-8 1-11-1-4 2-9 2-13 0-5 2-11 2-16 0-5 2-11 2-16 0-5 2-10 2-15 0-4 2-9 2-13 0-4 2-9 2-12 0-3 2-5 1-4-1z" fill="#fff"/></svg></span>';
  document.querySelectorAll('header .cart-btn, header .search, .nv3-b').forEach(b => { if (!b.querySelector('.nav-cap')){ b.classList.add('nav-capped'); b.insertAdjacentHTML('beforeend', cap); } });

  /* nieve: tres planos con distinta velocidad, tamaño y desenfoque, viento que va y viene */
  if (still) return;
  function snow(el, dens){
  const cv = document.createElement('canvas'); cv.className = 'nav-snow'; cv.setAttribute('aria-hidden', 'true'); el.appendChild(cv);
  const cx = cv.getContext('2d'); let w = 0, h = 0, fl = [], run = false, last = 0, tt = 0;
  const spr = [1, 2, 3].map(z => { const s = document.createElement('canvas'), r = z * 1.5 + 1; s.width = s.height = r * 4; const c = s.getContext('2d'), gr = c.createRadialGradient(r * 2, r * 2, 0, r * 2, r * 2, r * 2);
    gr.addColorStop(0, 'rgba(255,255,255,' + (z === 3 ? .95 : .9) + ')'); gr.addColorStop(z === 3 ? .25 : .5, 'rgba(255,255,255,' + (z === 3 ? .5 : .7) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, r * 4, r * 4); return s; });
  function size(){ const dpr = Math.min(devicePixelRatio || 1, 2); w = el.clientWidth; h = el.clientHeight; cv.width = w * dpr; cv.height = h * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const N = Math.round(Math.min(170, w * h / dens)); fl = []; for (let i = 0; i < N; i++) fl.push(mk(true)); }
  function mk(any){ const z = Math.random() < .5 ? 0 : Math.random() < .7 ? 1 : 2; return { x: Math.random() * w, y: any ? Math.random() * h : -12, z, v: 16 + z * 22 + Math.random() * 14, a: Math.random() * 6.280, f: .5 + Math.random() * .9, o: .35 + z * .2 + Math.random() * .2 }; }
  function frame(t){ if (!run) return; const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; tt += dt; cx.clearRect(0, 0, w, h);
    const wind = Math.sin(tt * .17) * 16 + Math.sin(tt * .6) * 5;
    for (let i = 0; i < fl.length; i++){ const p = fl[i]; p.y += p.v * dt; p.a += p.f * dt; p.x += (Math.sin(p.a) * (8 + p.z * 6) + wind * (.4 + p.z * .4)) * dt;
      if (p.y > h + 12){ fl[i] = mk(false); continue; } if (p.x < -12) p.x = w + 12; else if (p.x > w + 12) p.x = -12;
      const s = spr[p.z]; cx.globalAlpha = p.o * Math.min(1, (h - p.y) / 140 + .15); cx.drawImage(s, p.x - s.width / 2, p.y - s.height / 2); }
    requestAnimationFrame(frame); }
  let vis = true; function sync(){ const on = vis && !document.hidden; if (on && !run){ run = true; last = performance.now(); requestAnimationFrame(frame); } else if (!on) run = false; }
  size(); addEventListener('resize', () => { clearTimeout(size.t); size.t = setTimeout(size, 250); });
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { vis = e[0].isIntersecting; sync(); }).observe(el);
  document.addEventListener('visibilitychange', sync); sync();
  }
  snow(sec, 11000); snow(hero, 9000);
})();
