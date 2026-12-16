/* Casa Edel · intro de Navidad (1 dic – 6 ene). Noche en el Polo Norte: la fábrica con las ventanas encendidas,
   el trineo cruza por delante de la luna y se enciende el logo; después se abre la web.
   Una vez por visita. Se saltea tocando la pantalla. Con "reducir movimiento" queda la intro común. */
(function () {
  var d = new Date(), m = d.getMonth();
  if (!(m === 11 || (m === 0 && d.getDate() <= 6))) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  window.__ceNavIntro = true;                       // la intro común no corre
  var KEY = 'ce-intro-nav1', FORCE = /[?&]intro\b/.test(location.search);
  if (!FORCE) { try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, '1'); } catch (e) {} }
  var BG = '#050818';
  var pre = document.createElement('style');
  pre.textContent = 'html{background:' + BG + '}body>:not(#cein){visibility:hidden}';
  document.head.appendChild(pre);
  document.documentElement.classList.add('intro-on');

  var css = [
    '#cein,#cein *{box-sizing:border-box;margin:0;padding:0}',
    '#cein{position:fixed;inset:0;z-index:2147483000;background:' + BG + ';overflow:hidden;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '#cein .sc{position:absolute;inset:0;width:100%;height:100%;display:block;animation:ceinZoom 6s cubic-bezier(.2,.6,.2,1) both;transform-origin:62% 46%}',
    '@keyframes ceinZoom{from{transform:scale(1.0)}to{transform:scale(1.07)}}',
    '#cein .st{animation:ceinTw 2.6s ease-in-out infinite}', '@keyframes ceinTw{50%{opacity:.25}}',
    '#cein .win{animation:ceinWin .5s ease-out both}', '@keyframes ceinWin{from{opacity:0}to{opacity:1}}',
    '#cein .smk{animation:ceinSmk 3.2s linear infinite}', '@keyframes ceinSmk{0%{opacity:0;transform:translate(0,0) scale(.5)}20%{opacity:.55}100%{opacity:0;transform:translate(26px,-74px) scale(1.7)}}',
    '#cein .bob{animation:ceinBob 1.1s ease-in-out infinite}', '@keyframes ceinBob{50%{transform:translateY(-3px) rotate(-1.2deg)}}',
    '#cein .leg{animation:ceinLeg .42s ease-in-out infinite alternate;transform-box:fill-box}', '@keyframes ceinLeg{from{transform:rotate(-13deg)}to{transform:rotate(13deg)}}',
    '#cein .au{animation:ceinAu 7s ease-in-out infinite alternate}', '@keyframes ceinAu{from{opacity:.16;transform:translateX(-30px) skewX(-4deg)}to{opacity:.34;transform:translateX(30px) skewX(5deg)}}',
    '#cein .sn{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}',
    '#cein .lg{position:absolute;left:50%;top:44%;width:min(74vw,600px);transform:translate(-50%,-50%);opacity:0;will-change:transform,opacity}',
    '#cein .lg img{display:block;width:100%;height:auto;filter:drop-shadow(0 6px 30px rgba(5,8,24,.9)) drop-shadow(0 0 46px rgba(255,190,90,.28))}',
    '#cein .bl{position:absolute;left:-4%;right:-4%;top:-34%;height:30%;display:flex;justify-content:space-between;align-items:flex-end}',
    '#cein .bl i{width:2.1%;aspect-ratio:1;border-radius:50%;background:#5a4a34;transition:background .25s,box-shadow .25s}',
    '#cein .bl i:nth-child(odd){transform:translateY(-55%)}',
    '#cein .bl i.on{background:#ffe2a8;box-shadow:0 0 10px 3px rgba(255,196,96,.9),0 0 26px 9px rgba(255,170,70,.45)}',
    '#cein .vg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 44%,rgba(5,8,24,.0) 0,rgba(5,8,24,.0) 30%,rgba(5,8,24,.55) 100%);opacity:0;pointer-events:none}',
    '#cein .dim{position:absolute;inset:0;background:rgba(5,8,24,.5);opacity:0;pointer-events:none}',
    '#cein .sk{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));font:500 14px/1 Archivo,system-ui,-apple-system,sans-serif;color:rgba(255,255,255,.75);background:rgba(5,8,24,.35);border:1px solid rgba(255,255,255,.28);border-radius:999px;padding:10px 16px;cursor:pointer}'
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

  function casa(x, y, w, h, roof, wins) {
    var s = '<path d="M' + x + ' ' + y + 'h' + w + 'v' + (-h) + 'l' + (-w / 2) + ' ' + (-roof) + 'l' + (-w / 2) + ' ' + roof + 'z" fill="#0b1230"/>' +
      '<path d="M' + (x - 6) + ' ' + (y - h + 5) + 'l' + (w / 2 + 6) + ' ' + (-roof - 6) + 'l' + (w / 2 + 6) + ' ' + (roof + 6) + 'l-9 1l' + (-w / 2 + 3) + ' ' + (-roof + 4) + 'l' + (-w / 2 + 3) + ' ' + (roof - 4) + 'z" fill="#e9f0ff"/>';
    wins.forEach(function (q, i) { s += '<rect class="win" style="animation-delay:' + (0.5 + (q[4] || i) * .14) + 's" x="' + (x + q[0]) + '" y="' + (y - q[1]) + '" width="' + q[2] + '" height="' + q[3] + '" rx="1.5" fill="url(#ceinW)" filter="url(#ceinG)"/>'; });
    return s;
  }
  function pino(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M0-78l15 26h-8l16 24h-9l18 28h-64l18-28h-9l16-24h-8z" fill="#0a1a2e"/><path d="M0-78l15 26h-8l-7-12-7 12h-8zM-16-28l16-20 16 20h-9l-7-9-7 9z" fill="#dbe6ff" opacity=".85"/><rect x="-4" y="0" width="8" height="9" fill="#0a1226"/></g>'; }

  var stars = '', sd = 5; function rnd() { return (sd = (sd * 16807) % 2147483647) / 2147483647; }
  for (var i = 0; i < 110; i++) { var sx = rnd() * 1600, sy = rnd() * 520, sr = .5 + rnd() * 1.4; stars += '<circle class="' + (i % 3 ? '' : 'st') + '" style="animation-delay:' + (-rnd() * 3).toFixed(2) + 's" cx="' + sx.toFixed(0) + '" cy="' + sy.toFixed(0) + '" r="' + sr.toFixed(1) + '" fill="#fff" opacity="' + (.35 + rnd() * .6).toFixed(2) + '"/>'; }
  var smoke = ''; for (var k = 0; k < 4; k++) smoke += '<circle class="smk" style="animation-delay:' + (-k * .8) + 's;transform-origin:418px 498px" cx="418" cy="498" r="9" fill="#c9d6f5"/>';

  var svg = '<svg class="sc" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
    '<linearGradient id="ceinS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#040714"/><stop offset=".55" stop-color="#0b1740"/><stop offset="1" stop-color="#23397c"/></linearGradient>' +
    '<radialGradient id="ceinM" cx=".42" cy=".4" r=".62"><stop offset="0" stop-color="#fffdf2"/><stop offset=".8" stop-color="#f3ecd2"/><stop offset="1" stop-color="#e2d9b8"/></radialGradient>' +
    '<radialGradient id="ceinH"><stop offset="0" stop-color="#fff6d8" stop-opacity=".55"/><stop offset=".45" stop-color="#b9c8ff" stop-opacity=".16"/><stop offset="1" stop-color="#b9c8ff" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="ceinA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#57ffc9" stop-opacity="0"/><stop offset=".5" stop-color="#57ffc9" stop-opacity=".9"/><stop offset="1" stop-color="#4f8dff" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="ceinN1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9d8ff"/><stop offset="1" stop-color="#6f86c9"/></linearGradient>' +
    '<linearGradient id="ceinN2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef3ff"/><stop offset="1" stop-color="#93a8e2"/></linearGradient>' +
    '<linearGradient id="ceinW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#ffab3d"/></linearGradient>' +
    '<filter id="ceinG" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
    '<filter id="ceinB"><feGaussianBlur stdDeviation="26"/></filter></defs>' +
    '<rect width="1600" height="900" fill="url(#ceinS)"/>' + stars +
    '<g filter="url(#ceinB)"><path class="au" d="M-60 300C200 150 420 330 700 210S1200 120 1700 260v120C1300 250 1000 380 700 330S250 420-60 420z" fill="url(#ceinA)"/></g>' +
    '<g id="ceinMoon"><circle cx="1120" cy="300" r="330" fill="url(#ceinH)"/><circle cx="1120" cy="300" r="128" fill="url(#ceinM)"/>' +
    '<circle cx="1082" cy="262" r="20" fill="#d9cfab" opacity=".35"/><circle cx="1158" cy="330" r="28" fill="#d9cfab" opacity=".28"/><circle cx="1136" cy="246" r="11" fill="#d9cfab" opacity=".3"/></g>' +
    sleigh +
    '<path d="M0 640l150-130 110 70 140-150 170 160 130-90 170 130 150-150 180 150 140-90 260 150v260H0z" fill="#101c4a"/>' +
    '<path d="M400 430l36 38-22-8-14 14-12-16-24 12z M1070 480l34 36-20-8-14 12z" fill="#c4d2f7" opacity=".5"/>' +
    '<path d="M0 700C220 610 420 590 640 640S1080 720 1600 610v290H0z" fill="url(#ceinN1)"/>' +
    pino(150, 668, .9) + pino(214, 660, 1.2) + pino(640, 650, .8) + pino(700, 662, 1.05) +
    // la fábrica
    '<g id="ceinFab"><rect x="408" y="500" width="20" height="62" fill="#0b1230"/><rect x="404" y="496" width="28" height="8" rx="2" fill="#e9f0ff"/>' + smoke +
    casa(300, 656, 150, 78, 46, [[20, 60, 22, 26, 0], [62, 60, 22, 26, 2], [106, 60, 22, 26, 4], [58, 108, 30, 22, 6]]) +
    casa(436, 658, 110, 96, 58, [[16, 76, 20, 28, 1], [54, 76, 20, 28, 3], [34, 30, 26, 22, 5]]) +
    casa(236, 660, 76, 46, 30, [[14, 34, 18, 20, 7], [44, 34, 18, 20, 8]]) +
    '</g>' +
    '<path d="M0 760C260 690 520 720 800 760s560 20 800-70v210H0z" fill="url(#ceinN2)"/>' +
    pino(1330, 772, 1.5) + pino(1420, 790, 2.0) + pino(60, 800, 1.7) +
    '</svg>';

  function mount() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var el = document.createElement('div'); el.id = 'cein'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Electricidad Casa Edel');
    var bl = ''; for (var i = 0; i < 15; i++) bl += '<i></i>';
    el.innerHTML = svg + '<canvas class="sn"></canvas><div class="dim"></div><div class="vg"></div><div class="lg"><div class="bl">' + bl + '</div><img src="img/logo-light.png" alt="" width="541" height="143"></div><button type="button" class="sk">Saltar</button>';
    document.body.appendChild(el);
    if (pre.parentNode) pre.remove();
    var root = document.documentElement, prevOv = root.style.overflow; root.style.overflow = 'hidden';
    var lg = el.querySelector('.lg'), skip = el.querySelector('.sk'), timers = [], done = false, leaving = false;
    function after(ms, fn) { timers.push(setTimeout(fn, ms)); }
    function finish() { if (done) return; done = true; timers.forEach(clearTimeout); run = false; el.remove(); st.remove(); root.style.overflow = prevOv; root.classList.remove('intro-on'); try { dispatchEvent(new Event('ce-intro-done')); } catch (e) {} }

    // nieve
    var cv = el.querySelector('.sn'), cx = cv.getContext('2d'), W = 0, H = 0, fl = [], run = true, last = 0, tt = 0;
    function size() { var d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); }
    function mk(any) { var z = Math.random(); return { x: Math.random() * W, y: any ? Math.random() * H : -8, r: .8 + z * 2.2, v: 22 + z * 46, a: Math.random() * 6.28, o: .35 + z * .55 }; }
    size(); for (var i = 0; i < Math.min(170, W * H / 7000); i++) fl.push(mk(true));
    (function tick(t) { if (!run) return; var dt = Math.min(.05, (t - last) / 1000 || 0); last = t; tt += dt; cx.clearRect(0, 0, W, H); cx.fillStyle = '#fff';
      for (var i = 0; i < fl.length; i++) { var p = fl[i]; p.y += p.v * dt; p.a += dt; p.x += (Math.sin(p.a) * 10 + 14) * dt; if (p.y > H + 8 || p.x > W + 8) { fl[i] = mk(false); if (p.x > W + 8) fl[i].x = -6, fl[i].y = Math.random() * H; continue; }
        cx.globalAlpha = p.o; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.28); cx.fill(); }
      requestAnimationFrame(tick); })(0);

    // el trineo cruza por delante de la luna
    var sl = el.querySelector('#ceinSl');
    var portrait = innerWidth / innerHeight < .8;
    if (portrait) { // en el celular se ve solo el centro de la escena: la fábrica y la luna se acercan
      el.querySelector('#ceinFab').setAttribute('transform', 'translate(322 6)');
      el.querySelector('#ceinMoon').setAttribute('transform', 'translate(905 230) scale(.62) translate(-1120 -300)');
      el.querySelector('.sc').style.transformOrigin = '50% 40%'; }
    sl.animate(portrait ? [
      { transform: 'translate(540px,390px) scale(.3) rotate(-13deg)' },
      { transform: 'translate(826px,214px) scale(.36) rotate(-9deg)', offset: .55 },
      { transform: 'translate(1060px,120px) scale(.42) rotate(-7deg)' }
    ] : [
      { transform: 'translate(560px,470px) scale(.5) rotate(-13deg)' },
      { transform: 'translate(900px,300px) scale(.62) rotate(-9deg)', offset: .5 },
      { transform: 'translate(1420px,150px) scale(.74) rotate(-7deg)' }
    ], { duration: 3000, delay: 250, easing: 'cubic-bezier(.3,.1,.5,1)', fill: 'both' });

    // el logo aparece y la guirnalda se enciende
    var T = 2350;
    el.querySelector('.dim').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: T - 200, fill: 'forwards', easing: 'ease' });
    el.querySelector('.vg').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: T - 200, fill: 'forwards', easing: 'ease' });
    lg.animate([{ opacity: 0, transform: 'translate(-50%,-44%) scale(.94)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }], { duration: 750, delay: T, fill: 'forwards', easing: 'cubic-bezier(.2,.8,.2,1)' });
    Array.prototype.forEach.call(lg.querySelectorAll('.bl i'), function (b, i) { after(T + 420 + i * 55, function () { b.classList.add('on'); }); });

    function leave(fast) {
      if (leaving) return; leaving = true; skip.style.display = 'none'; el.style.pointerEvents = 'none';
      var D = fast ? 420 : 900, ease = 'cubic-bezier(.7,0,.2,1)';
      var target = document.querySelector('header .mark img'), tr = target && target.getBoundingClientRect(), im = lg.querySelector('img'), sr = im.getBoundingClientRect();
      if (!fast && tr && tr.width > 20 && sr.width > 20 && tr.bottom > 0) {
        var k = tr.width / sr.width, dx = (tr.left + tr.width / 2) - (sr.left + sr.width / 2), dy = (tr.top + tr.height / 2) - (sr.top + sr.height / 2);
        target.style.visibility = 'hidden'; lg.querySelector('.bl').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
        lg.getAnimations().forEach(function (a) { try { a.commitStyles(); a.cancel(); } catch (e) {} });
        im.animate([{ transform: 'none' }, { transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + k.toFixed(4) + ')' }], { duration: D, easing: ease, fill: 'forwards' });
        ['.sc', '.sn', '.dim', '.vg'].forEach(function (q) { el.querySelector(q).animate([{ opacity: getComputedStyle(el.querySelector(q)).opacity }, { opacity: 0 }], { duration: D * .8, easing: 'ease-in-out', fill: 'forwards' }); });
        el.animate([{ backgroundColor: BG }, { backgroundColor: 'rgba(5,8,24,0)' }], { duration: D * .8, delay: D * .1, easing: 'ease-in-out', fill: 'forwards' });
        setTimeout(function () { target.style.visibility = ''; finish(); }, D + 40);
      } else { el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: D, easing: 'ease', fill: 'forwards' }); setTimeout(finish, D + 30); }
    }
    el.addEventListener('click', function () { leave(true); });
    var loaded = document.readyState === 'complete'; if (!loaded) addEventListener('load', function () { loaded = true; }, { once: true });
    after(T + 2100, function () { if (loaded) leave(); else { addEventListener('load', function () { leave(); }, { once: true }); after(2500, leave); } });
    after(10000, function () { leave(true); });
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount, { once: true });
})();
