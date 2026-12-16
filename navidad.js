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
    '<div class="nvh-tree"><img class="nvh-ph" src="navidad/pino.webp" alt="Arbolito de Navidad armado con productos de Casa Edel, con las luces encendidas" width="560" height="700" decoding="async"></div></div>';
  hero.parentNode.insertBefore(sec, hero);
  const tree = sec.querySelector('.nvh-tree'), nc = navigator.connection || {};
  let gl = false; try { const c = document.createElement('canvas'); gl = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) {}
  // con poca memoria, ahorro de datos o "menos movimiento" queda la foto fija del árbol
  if (gl && !still && !nc.saveData && !/(^|-)2g$/.test(nc.effectiveType || '') && !(navigator.deviceMemory && navigator.deviceMemory < 3)){
    const go = () => import('./navidad/pino3d.js').then(m => { window.__pino = m.start(tree, () => tree.classList.add('live')); }).catch(() => {});
    if (document.readyState === 'complete') setTimeout(go, 200); else addEventListener('load', () => setTimeout(go, 200));
  }
})();
