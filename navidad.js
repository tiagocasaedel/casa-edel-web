/* Portada de Navidad: del 1 de diciembre al 6 de enero el arbolito (que gira, con luces que se prenden y apagan)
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
    '<div class="nvh-tree"><img class="nvh-ph" src="navidad/pino.webp" alt="Arbolito de Navidad con las luces encendidas" width="560" height="700" decoding="async"></div></div>';
  hero.parentNode.insertBefore(sec, hero);
  /* detalles: destellos suaves en el fondo de la portada y un saludo en el pie */
  { let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; let o = '';
    for (let i = 0; i < 14; i++){ const x = 3 + rnd() * 94, y = 6 + rnd() * 84, z = 8 + rnd() * 12; if (x > 6 && x < 46 && y > 22 && y < 82) continue;
      o += '<svg class="nvh-sp" viewBox="0 0 24 24" style="left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%;width:' + z.toFixed(0) + 'px;animation-delay:' + (-rnd() * 6).toFixed(1) + 's" aria-hidden="true"><path d="M12 0l1.9 10.1L24 12l-10.1 1.9L12 24l-1.9-10.1L0 12l10.100-1.900z" fill="#ffe2a6"/></svg>'; }
    sec.insertAdjacentHTML('afterbegin', '<div class="nvh-sps" aria-hidden="true">' + o.replace(/10\.100-1\.900/g, '10.1-1.9') + '</div>'); }
  const fp = document.getElementById('staffLinks'); if (fp && fp.parentNode && !document.querySelector('.nvh-foot')){ const g = document.createElement('p'); g.className = 'nvh-foot'; g.textContent = 'Felices fiestas de parte de todo el equipo de Casa Edel.'; fp.parentNode.parentNode.insertBefore(g, fp.parentNode); }
  const tree = sec.querySelector('.nvh-tree'), nc = navigator.connection || {};
  let gl = false; try { const c = document.createElement('canvas'); gl = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) {}
  // con poca memoria, ahorro de datos o "menos movimiento" queda la foto fija del árbol
  if (gl && !still && !nc.saveData && !/(^|-)2g$/.test(nc.effectiveType || '') && !(navigator.deviceMemory && navigator.deviceMemory < 3)){
    const go = () => import('./navidad/arbol3d.js').then(m => { window.__pino = m.start(tree, () => tree.classList.add('live')); }).catch(() => {});
    if (document.readyState === 'complete') setTimeout(go, 200); else addEventListener('load', () => setTimeout(go, 200));
  }
})();
