/* Casa Edel · intro de Navidad (1 dic – 6 ene). Noche en el Polo Norte (una escena real, hecha como render): la cabaña con las luces encendidas,
   nieve, el trineo cruza por delante de la luna y el logo se enciende letra por letra; después se abre la web.
   Una vez por visita. Se saltea tocando la pantalla. Con "reducir movimiento" queda la intro común. */
(function () {
  var d = new Date(), m = d.getMonth();
  if (!(m === 11 || (m === 0 && d.getDate() <= 6))) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  window.__ceNavIntro = true;                       // la intro común no corre
  var KEY = 'ce-intro-nav1', FORCE = /[?&]intro\b/.test(location.search);
  if (!FORCE) { try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, '1'); } catch (e) {} }
  var BG = '#040714';
  try { new Image().src = 'navidad/polo.webp'; new Image().src = 'navidad/logo-letras.webp'; } catch (e) {}   // se empiezan a bajar ya
  var pre = document.createElement('style');
  pre.textContent = 'html{background:' + BG + '}body>:not(#cein){visibility:hidden}';
  document.head.appendChild(pre);
  document.documentElement.classList.add('intro-on');

  var M = {"W":1100,"H":296,"SW":1962,"SH":184,"t":[{"n":"C","sx":0,"w":95,"h":132,"x":6,"y":124},{"n":"A1","sx":99,"w":90,"h":128,"x":81,"y":126},{"n":"S","sx":193,"w":94,"h":133,"x":172,"y":124},{"n":"A2","sx":291,"w":106,"h":160,"x":245,"y":126},{"n":"E1","sx":401,"w":235,"h":183,"x":339,"y":106},{"n":"D","sx":640,"w":225,"h":183,"x":533,"y":106},{"n":"E2","sx":869,"w":241,"h":184,"x":708,"y":106},{"n":"L","sx":1114,"w":185,"h":183,"x":909,"y":106},{"n":"e0","sx":1303,"w":157,"h":76,"x":277,"y":7},{"n":"e1","sx":1464,"w":164,"h":79,"x":424,"y":5},{"n":"e2","sx":1632,"w":37,"h":76,"x":578,"y":7},{"n":"e3","sx":1673,"w":88,"h":80,"x":606,"y":5},{"n":"e4","sx":1765,"w":65,"h":76,"x":681,"y":7},{"n":"e5","sx":1834,"w":54,"h":74,"x":741,"y":9},{"n":"e6","sx":1892,"w":66,"h":76,"x":796,"y":7}]};   // posición de cada letra del logo dentro de la tira navidad/logo-letras.webp
  var IW = 1600, IH = 900, LUNA = [953, 126, 71], CHIM = [564, 349];
  var css = [
    '#cein,#cein *{box-sizing:border-box;margin:0;padding:0}',
    '#cein{position:fixed;inset:0;z-index:2147483000;background:#040714;overflow:hidden;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '#cein .im{position:absolute;left:0;top:0;transform-origin:56% 40%;animation:ceinZoom 7s cubic-bezier(.2,.6,.2,1) both;will-change:transform}',
    '@keyframes ceinZoom{from{transform:scale(1)}to{transform:scale(1.08)}}',
    '#cein .im>img,#cein .im>svg{position:absolute;inset:0;width:100%;height:100%;display:block}',
    '#cein .im>img{opacity:0;transition:opacity .45s ease}', '#cein .im>img.ok{opacity:1}',
    '#cein .sky{position:absolute;left:0;right:0;top:0;background:#040714;overflow:hidden}',
    '#cein .sky i{position:absolute;width:2px;height:2px;border-radius:50%;background:#fff}',
    '#cein .au{position:absolute;left:-10%;right:-10%;top:4%;height:34%;background:linear-gradient(100deg,transparent 5%,rgba(70,255,190,.5) 30%,rgba(80,150,255,.35) 55%,rgba(70,255,190,.4) 75%,transparent 95%);filter:blur(38px);mix-blend-mode:screen;opacity:.2;animation:ceinAu 7s ease-in-out infinite alternate;border-radius:50%}',
    '@keyframes ceinAu{from{opacity:.12;transform:translateX(-4%) skewX(-6deg) scaleY(.8)}to{opacity:.3;transform:translateX(4%) skewX(6deg) scaleY(1.1)}}',
    '#cein .mg{position:absolute;border-radius:50%;background:radial-gradient(closest-side,rgba(255,246,214,.5),rgba(190,205,255,.16) 45%,transparent 72%);mix-blend-mode:screen;animation:ceinMg 4s ease-in-out infinite alternate}',
    '@keyframes ceinMg{from{opacity:.75}to{opacity:1}}',
    '#cein .smk{animation:ceinSmk 3.6s linear infinite}', '@keyframes ceinSmk{0%{opacity:0;transform:translate(0,0) scale(.4)}18%{opacity:.34}100%{opacity:0;transform:translate(34px,-96px) scale(2.2)}}',
    '#cein .bob{animation:ceinBob 1.1s ease-in-out infinite}', '@keyframes ceinBob{50%{transform:translateY(-3px) rotate(-1.2deg)}}',
    '#cein .leg{animation:ceinLeg .42s ease-in-out infinite alternate;transform-box:fill-box}', '@keyframes ceinLeg{from{transform:rotate(-13deg)}to{transform:rotate(13deg)}}',
    '#cein .sn{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}',
    '#cein #ceinSl{filter:drop-shadow(0 0 5px rgba(196,214,255,.75))}',
    '#cein .dim{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 42%,rgba(4,7,20,.5) 0,rgba(4,7,20,.42) 40%,rgba(4,7,20,.72) 100%);opacity:0;pointer-events:none}',
    '#cein .lg{position:absolute;left:50%;top:41%;width:min(76vw,640px);aspect-ratio:' + M.W + '/' + M.H + ';transform:translate(-50%,-50%);will-change:transform}',
    '#cein .lg::before{content:"";position:absolute;inset:-60% -22%;background:radial-gradient(closest-side,rgba(255,176,84,.3),rgba(255,176,84,.1) 50%,transparent 75%);opacity:0;transition:opacity 1.2s ease}',
    '#cein .lg.on::before{opacity:1}',
    '#cein .lt{position:absolute;overflow:hidden;opacity:0}',
    '#cein .lt img{position:absolute;top:0;left:0;height:100%;max-width:none;user-select:none;pointer-events:none}',
    '#cein .lw{position:absolute;inset:0;filter:drop-shadow(0 8px 26px rgba(4,7,20,.85))}',
    '#cein .sk{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));font:500 14px/1 Archivo,system-ui,-apple-system,sans-serif;color:rgba(255,255,255,.78);background:rgba(4,7,20,.4);border:1px solid rgba(255,255,255,.28);border-radius:999px;padding:10px 16px;cursor:pointer;backdrop-filter:blur(6px)}'
  ].join('\n');

  // un reno al galope (mira a la derecha), en una caja de 100×70
  function reno(x, y, ph) {
    var leg = function (lx, ly, w, cls, dl) { return '<g class="leg" style="transform-origin:50% 0;animation-delay:' + dl + 's"><path d="M' + lx + ' ' + ly + 'l' + w + ' 13 l-2 12" fill="none" stroke="#070b1f" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g>'; };
    return '<g transform="translate(' + x + ' ' + y + ')"><g class="bob" style="animation-delay:' + ph + 's">' +
      leg(30, 44, -7, '', ph) + leg(36, 45, -3, '', ph + .21) + leg(64, 44, 6, '', ph + .1) + leg(70, 43, 9, '', ph + .31) +
      '<path d="M22 40c2-8 12-11 26-10 10 0 20-1 26 3 4-4 7-10 9-16l6 1c0 7-2 13-6 19 1 6-2 11-9 12H34c-7 0-13-3-12-9z" fill="#070b1f"/>' +
      '<path d="M82 17c4-5 10-6 15-3l6 4c1 3-1 5-5 5l-9 1c-4 0-7-3-7-7z" fill="#070b1f"/>' +
      '<path d="M88 14c-2-6-1-11 3-15M88 8c-4-2-6-5-6-9M90 5c3-2 6-2 9-1M92 13c2-5 6-8 11-9M97 9c1-4 4-6 7-7" fill="none" stroke="#070b1f" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M22 38c-4-1-6-4-6-7 4 0 7 2 8 5z" fill="#070b1f"/></g></g>';
  }
  var trineo = '<g class="bob" style="animation-delay:.3s"><path d="M4 62c8 10 22 12 40 12h70c10 0 16-5 18-12" fill="none" stroke="#070b1f" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M24 74v-9M96 74v-9" stroke="#070b1f" stroke-width="3.4" stroke-linecap="round"/>' +
    '<path d="M12 38c2 18 10 27 26 27h62c12 0 20-8 22-22l-14 2c-4 6-10 9-18 9H52c-12 0-18-6-20-18z" fill="#070b1f"/>' +
    '<path d="M8 40c-6-10-4-22 6-28 10-5 22-2 28 6 5 8 4 20-2 28-8 4-22 2-32-6z" fill="#070b1f"/>' +           // bolsa de regalos
    '<path d="M58 54c-4-12 0-24 10-28 10-3 20 3 22 14 1 6 0 11-3 14z" fill="#070b1f"/>' +                        // Papá Noel
    '<circle cx="76" cy="20" r="8.5" fill="#070b1f"/><path d="M68 16c2-10 12-14 22-8l10 8-6 3c-8-6-18-6-26-3z" fill="#070b1f"/><circle cx="101" cy="18" r="3.6" fill="#070b1f"/>' +
    '<path d="M88 38c8 0 14 2 20 6" fill="none" stroke="#070b1f" stroke-width="3.4" stroke-linecap="round"/></g>';
  var sleigh = '<g id="ceinSl">' + trineo + '<path d="M118 44C170 36 230 34 300 32" fill="none" stroke="#070b1f" stroke-width="1.4"/>' +
    reno(128, 8, 0) + reno(206, 2, .2) + reno(284, -4, .4) + '</g>';
  var smoke = ''; for (var k = 0; k < 5; k++) smoke += '<circle class="smk" style="animation-delay:' + (-k * .72) + 's;transform-origin:' + CHIM[0] + 'px ' + CHIM[1] + 'px" cx="' + CHIM[0] + '" cy="' + CHIM[1] + '" r="11" fill="#dfe6f7" filter="url(#ceinF)"/>';
  var svg = '<svg viewBox="0 0 ' + IW + ' ' + IH + '" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="ceinF" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5"/></filter></defs>' + smoke + sleigh + '</svg>';

  function mount() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var el = document.createElement('div'); el.id = 'cein'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Electricidad Casa Edel');
    var stars = '', sd = 5; function rnd() { return (sd = (sd * 16807) % 2147483647) / 2147483647; }
    for (var i = 0; i < 70; i++) stars += '<i style="left:' + (rnd() * 100).toFixed(1) + '%;top:' + (rnd() * 100).toFixed(1) + '%;opacity:' + (.25 + rnd() * .6).toFixed(2) + ';transform:scale(' + (.5 + rnd()).toFixed(2) + ')"></i>';
    var letters = M.t.map(function (t) { return '<div class="lt" data-n="' + t.n + '" style="left:' + (t.x / M.W * 100) + '%;top:' + (t.y / M.H * 100) + '%;width:' + (t.w / M.W * 100) + '%;height:' + (t.h / M.H * 100) + '%"><img alt="" src="navidad/logo-letras.webp" style="width:' + (M.SW / t.w * 100) + '%;height:' + (M.SH / t.h * 100) + '%;left:' + (-t.sx / t.w * 100) + '%"></div>'; }).join('');
    el.innerHTML = '<div class="sky">' + stars + '</div><div class="im"><img alt="" src="navidad/polo.webp" decoding="async"><div class="mg"></div>' + svg + '</div><div class="au"></div><canvas class="sn"></canvas><div class="dim"></div><div class="lg"><div class="lw">' + letters + '</div></div><button type="button" class="sk">Saltar</button>';
    document.body.appendChild(el);
    if (pre.parentNode) pre.remove();
    var root = document.documentElement, prevOv = root.style.overflow; root.style.overflow = 'hidden';
    var im = el.querySelector('.im'), pic = im.querySelector('img'), sky = el.querySelector('.sky'), mg = el.querySelector('.mg'), lg = el.querySelector('.lg'), skip = el.querySelector('.sk'), timers = [], done = false, leaving = false, run = true;
    if (pic.complete) pic.classList.add('ok'); else pic.addEventListener('load', function () { pic.classList.add('ok'); });
    function after(ms, fn) { timers.push(setTimeout(fn, ms)); }
    function finish() { if (done) return; done = true; timers.forEach(clearTimeout); run = false; el.remove(); st.remove(); root.style.overflow = prevOv; root.classList.remove('intro-on'); try { dispatchEvent(new Event('ce-intro-done')); } catch (e) {} }

    // la foto cubre la pantalla; en vertical va apoyada abajo, con más cielo arriba, para que entren la cabaña y la luna
    var W = innerWidth, H = innerHeight, portrait = W / H < .8, iw, ih, ix, iy;
    if (portrait) { ih = Math.max(H * .66, W * 1.25 * IH / IW); iw = ih * IW / IH; ix = W / 2 - iw * .5; iy = H - ih; }
    else { var k = Math.max(W / IW, H / IH); iw = IW * k; ih = IH * k; ix = (W - iw) * .5; iy = (H - ih) * .35; }
    im.style.cssText += ';width:' + iw + 'px;height:' + ih + 'px;left:' + ix + 'px;top:' + iy + 'px'; sky.style.height = Math.max(0, iy + 4) + 'px';
    var gr = LUNA[2] * 4.6; mg.style.cssText = 'left:' + ((LUNA[0] - gr) / IW * 100) + '%;top:' + ((LUNA[1] - gr) / IH * 100) + '%;width:' + (gr * 2 / IW * 100) + '%;height:' + (gr * 2 / IH * 100) + '%';
    if (portrait) lg.style.top = Math.max(24, (iy + ih * .14) / H * 100 - 21) + '%';

    // nieve
    var cv = el.querySelector('.sn'), cx = cv.getContext('2d'), fl = [], last = 0;
    (function () { var d = Math.min(devicePixelRatio || 1, 2); cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); })();
    var spr = [0, 1, 2].map(function (z) { var s = document.createElement('canvas'), r = 2 + z * 2.2; s.width = s.height = r * 4; var c = s.getContext('2d'), g = c.createRadialGradient(r * 2, r * 2, 0, r * 2, r * 2, r * 2); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(z === 2 ? .3 : .5, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, r * 4, r * 4); return s; });
    function mk(any) { var u = Math.random(), z = u < .55 ? 0 : u < .9 ? 1 : 2; return { x: Math.random() * (W + 80) - 80, y: any ? Math.random() * H : -12, z: z, v: 26 + z * 34 + Math.random() * 18, a: Math.random() * 6.28, o: .4 + z * .2 + Math.random() * .2 }; }
    for (var i = 0; i < Math.min(190, W * H / 6500); i++) fl.push(mk(true));
    (function tick(t) { if (!run) return; var dt = Math.min(.05, (t - last) / 1000 || 0); last = t; cx.clearRect(0, 0, W, H);
      for (var i = 0; i < fl.length; i++) { var p = fl[i]; p.y += p.v * dt; p.a += dt; p.x += (Math.sin(p.a) * 9 + 12 + p.z * 8) * dt; if (p.y > H + 12 || p.x > W + 12) { fl[i] = mk(false); continue; }
        var s = spr[p.z]; cx.globalAlpha = p.o; cx.drawImage(s, p.x - s.width / 2, p.y - s.height / 2); }
      requestAnimationFrame(tick); })(0);

    // el trineo cruza por delante de la luna
    var sl = el.querySelector('#ceinSl'), sc = .3, hw = 195 * sc, hh = 40 * sc;
    function at(x, y, s, r) { return 'translate(' + (x - 195 * s) + 'px,' + (y - 40 * s) + 'px) scale(' + s + ') rotate(' + r + 'deg)'; }
    sl.animate([{ transform: at(LUNA[0] - 520, LUNA[1] + 250, .24, -17) }, { transform: at(LUNA[0] - 4, LUNA[1] + 6, .3, -9), offset: .56 }, { transform: at(LUNA[0] + 520, LUNA[1] - 96, .36, -6) }],
      { duration: 3300, delay: 300, easing: 'cubic-bezier(.3,.1,.5,1)', fill: 'both' });

    // el logo se enciende letra por letra, como un cartel que recibe corriente
    var T = 2500, L = {}; Array.prototype.forEach.call(lg.querySelectorAll('.lt'), function (d) { L[d.getAttribute('data-n')] = d; });
    el.querySelector('.dim').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1000, delay: T - 350, fill: 'forwards', easing: 'ease' });
    ['C', 'A1', 'S', 'A2', 'E1', 'D', 'E2', 'L'].forEach(function (n, i) {
      L[n].animate([{ opacity: 0, filter: 'brightness(3) blur(3px)', transform: 'translateY(6%) scale(1.04)' }, { opacity: 1, filter: 'brightness(2.2) blur(0)', transform: 'none', offset: .28 }, { opacity: .45, filter: 'brightness(1)', offset: .46 }, { opacity: 1, filter: 'brightness(1.6)', offset: .62 }, { opacity: 1, filter: 'brightness(1)', transform: 'none' }],
        { duration: 620, delay: T + i * 105, easing: 'ease-out', fill: 'both' }); });
    var T2 = T + 8 * 105 + 180;
    M.t.filter(function (t) { return t.n.charAt(0) === 'e'; }).forEach(function (t, i) {
      L[t.n].animate([{ opacity: 0, transform: 'translateY(45%)', filter: 'blur(3px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 420, delay: T2 + i * 45, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }); });
    after(T + 500, function () { lg.classList.add('on'); });
    lg.querySelector('.lw').animate([{ filter: 'drop-shadow(0 8px 26px rgba(4,7,20,.85)) brightness(1)' }, { filter: 'drop-shadow(0 8px 26px rgba(4,7,20,.85)) brightness(1.35)', offset: .4 }, { filter: 'drop-shadow(0 8px 26px rgba(4,7,20,.85)) brightness(1)' }], { duration: 900, delay: T2 + 520, easing: 'ease-in-out' });
    var END = T2 + 7 * 45 + 1500;

    function leave(fast) {
      if (leaving) return; leaving = true; skip.style.display = 'none'; el.style.pointerEvents = 'none';
      var D = fast ? 420 : 950, ease = 'cubic-bezier(.7,0,.2,1)';
      var target = document.querySelector('header .mark img'), tr = target && target.getBoundingClientRect(), sr = lg.getBoundingClientRect();
      if (!fast && tr && tr.width > 20 && sr.width > 20 && tr.bottom > 0) {
        var k = tr.width / sr.width, dx = (tr.left + tr.width / 2) - (sr.left + sr.width / 2), dy = (tr.top + tr.height / 2) - (sr.top + sr.height / 2);
        target.style.visibility = 'hidden'; lg.classList.remove('on');
        lg.animate([{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-50%) translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + k.toFixed(4) + ')' }], { duration: D, easing: ease, fill: 'forwards' });
        ['.im', '.sky', '.au', '.sn', '.dim'].forEach(function (q) { var n = el.querySelector(q); n.animate([{ opacity: getComputedStyle(n).opacity }, { opacity: 0 }], { duration: D * .8, easing: 'ease-in-out', fill: 'forwards' }); });
        el.animate([{ backgroundColor: '#040714' }, { backgroundColor: 'rgba(4,7,20,0)' }], { duration: D * .8, delay: D * .1, easing: 'ease-in-out', fill: 'forwards' });
        setTimeout(function () { target.style.visibility = ''; finish(); }, D + 40);
      } else { el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: D, easing: 'ease', fill: 'forwards' }); setTimeout(finish, D + 30); }
    }
    el.addEventListener('click', function () { leave(true); });
    var loaded = document.readyState === 'complete'; if (!loaded) addEventListener('load', function () { loaded = true; }, { once: true });
    after(END, function () { if (loaded) leave(); else { addEventListener('load', function () { leave(); }, { once: true }); after(2500, leave); } });
    after(11000, function () { leave(true); });
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount, { once: true });
})();
