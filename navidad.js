/* Toques navideños: arbolito de térmicas (caen y se encastran en rieles DIN) + guirnalda de luces en la portada.
   Se muestra del 1 de diciembre al 6 de enero; fuera de esas fechas no hace nada. Para sacarlo antes: borrar las dos líneas de navidad.css / navidad.js del HTML. */
(function(){
  const d = new Date(), m = d.getMonth(), day = d.getDate();
  if (!(m === 11 || (m === 0 && day <= 6))) return;
  const R = [['t3'], ['t3','t3'], ['t4','t2','t4'], ['t3','t3','t3','t3'], ['t4','t3','t2','t3','t4'], ['t3','t3','t3','t3','t3','t3'], ['t4','t3','t4','t2','t4','t3','t4']];
  const COL = ['#e23b2e', '#f5b320', '#2fa35a', '#3d8bfd'];
  const total = R.reduce((n, r) => n + r.length, 0);
  let k = 0;
  const rowsHTML = R.map((r, ri) => {
    // caen primero los de abajo
    const before = R.slice(ri + 1).reduce((n, x) => n + x.length, 0);
    const nd = ri < 1 ? 0 : Math.min(4, 1 + Math.floor(ri / 1.6)); let dd = ''; for (let q = 0; q < nd; q++){ const x = ((q + 0.5 + (ri % 2 ? .22 : -.22)) / nd * 100).toFixed(1); dd += '<i class="nav-dot" style="left:' + x + '%;--c:' + COL[(ri + q) % 4] + ';--t:' + ((ri * 3 + q * 5) % 9 / 6).toFixed(2) + 's"></i>'; }
    return '<span class="nav-row">' + dd + r.map((t, i) => {
      const dl = (0.15 + (before + i) * 0.075).toFixed(2), rot = ((k++ % 2 ? 1 : -1) * (5 + (k * 7) % 9));
      return '<img class="nav-pc" src="img/navidad/' + t + '.webp" alt="" style="--d:' + dl + 's;--r:' + rot + 'deg" loading="lazy" decoding="async">';
    }).join('') + '</span>';
  }).join('');
  const tEnd = 0.15 + total * 0.075;
  const dots = '';
  const sec = document.createElement('section');
  sec.className = 'nav-sec'; sec.id = 'navidad'; sec.setAttribute('aria-label', 'Felices fiestas');
  sec.innerHTML = '<div class="nav-in"><div><p class="nav-kick">Diciembre en Casa Edel</p><h2 class="nav-t">Felices <em>fiestas</em></h2>' +
    '<p class="nav-p">Gracias por elegirnos este año. Armamos el arbolito con lo que mejor conocemos: térmicas, rieles y una buena lámpara arriba.</p>' +
    '<a class="nav-btn" href="#catalogo" data-goto>Ver catálogo</a></div>' +
    '<button class="nav-tree" type="button" aria-label="Arbolito de Navidad hecho con térmicas. Tocá para armarlo de nuevo">' +
    '<span class="nav-star"><img src="img/navidad/lamp.webp" alt="" style="--d:' + (tEnd + .1).toFixed(2) + 's;--r:0deg"></span>' + rowsHTML +
    '<span class="nav-row nav-trunk"><img class="nav-pc" src="img/navidad/t2.webp" alt="" style="--d:.05s;--r:3deg"></span>' + dots + '</button></div>';
  const anchor = document.getElementById('nuevos') || document.getElementById('categorias');
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor);
  const tree = sec.querySelector('.nav-tree'); let tm;
  function play(){ clearTimeout(tm); tree.classList.remove('on', 'lit'); void tree.offsetWidth; tree.classList.add('on'); tm = setTimeout(() => tree.classList.add('lit'), (tEnd + 1) * 1000); }
  if ('IntersectionObserver' in window){
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)){ io.disconnect(); play(); } }, { threshold: .35 });
    io.observe(tree);
  } else play();
  tree.addEventListener('click', play);
  /* guirnalda */
  const hero = document.getElementById('portada');
  if (hero){
    const W = 1440, n = 24, cols = ['#e23b2e', '#f5b320', '#2fa35a', '#3d8bfd'];
    let path = 'M0 4', bulbs = '';
    for (let i = 0; i < n; i++){ const x0 = i * W / n, x1 = (i + 1) * W / n, xm = (x0 + x1) / 2; path += ' Q' + xm + ' 24 ' + x1 + ' 4';
      bulbs += '<g class="b"><rect x="' + (xm - 2.5) + '" y="12" width="5" height="5" rx="1" fill="#1b2140"/><ellipse cx="' + xm + '" cy="22" rx="5" ry="7" fill="' + cols[i % 4] + '"/><ellipse cx="' + xm + '" cy="22" rx="11" ry="12" fill="' + cols[i % 4] + '" opacity=".22"/></g>'; }
    const g = document.createElement('div'); g.className = 'nav-lights'; g.setAttribute('aria-hidden', 'true');
    g.innerHTML = '<svg viewBox="0 0 ' + W + ' 34" preserveAspectRatio="none"><path d="' + path + '" fill="none" stroke="#2a3158" stroke-width="2"/>' + bulbs + '</svg>';
    if (getComputedStyle(hero).position === 'static') hero.style.position = 'relative';
    hero.appendChild(g);
  }
})();
