/* Casa Edel · intro de Navidad (1 dic – 6 ene).
   Entra una mano con guante de Papá Noel y chasquea los dedos; con el chasquido la luz pega un par de parpadeos
   y recién ahí aparece el logo. Después la mano se va y el logo viaja al encabezado.
   Una vez por visita. Se saltea tocando la pantalla. Con "reducir movimiento" queda la intro común. */
(function () {
  var d = new Date(), m = d.getMonth();
  if (!(m === 11 || (m === 0 && d.getDate() <= 6))) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  window.__ceNavIntro = true;                       // la intro común no corre
  var KEY = 'ce-intro-nav3', FORCE = /[?&]intro\b/.test(location.search);
  if (!FORCE) { try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, '1'); } catch (e) {} }
  var BG = '#04060f';
  try { ['navidad/mano-1.webp', 'navidad/mano-2.webp', 'img/logo-light.png'].forEach(function (u) { new Image().src = u; }); } catch (e) {}
  var pre = document.createElement('style');
  pre.textContent = 'html{background:' + BG + '}body>:not(#cein){visibility:hidden}';
  document.head.appendChild(pre);
  document.documentElement.classList.add('intro-on');
  var css = [
    '#cein,#cein *{box-sizing:border-box;margin:0;padding:0}',
    '#cein{position:fixed;inset:0;z-index:2147483000;background:' + BG + ';overflow:hidden;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '#cein .rm{position:absolute;inset:0;background:radial-gradient(ellipse 80% 75% at 50% 44%,#1b2756 0,#0e1736 42%,#070b1f 78%,#04060f 100%);opacity:0;will-change:opacity}',
    '#cein .lg{position:absolute;left:50%;top:37%;width:min(76vw,680px);aspect-ratio:541/143;transform:translate(-50%,-50%);will-change:transform}',
    '#cein .lg img{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;will-change:opacity;filter:drop-shadow(0 10px 34px rgba(0,0,0,.6))}',
    '#cein .lg::before{content:"";position:absolute;inset:-70% -24%;background:radial-gradient(closest-side,rgba(255,255,255,.13),rgba(120,150,255,.07) 45%,transparent 72%);opacity:var(--l,0)}',
    '#cein .hd{position:absolute;right:max(-2vw,calc(50vw - 640px));bottom:-3%;height:min(57vh,560px);aspect-ratio:583/823;transform-origin:80% 94%;will-change:transform,filter;pointer-events:none}',
    '#cein .hd img{position:absolute;inset:0;display:block;width:100%;height:100%}',
    '#cein .hd .p2{visibility:hidden}', '#cein .hd.snap .p1{visibility:hidden}', '#cein .hd.snap .p2{visibility:visible}',
    '#cein .sp{position:absolute;left:27%;top:17%;width:0;height:0}',
    '#cein .sp i{position:absolute;left:-1px;top:0;width:2px;height:18px;margin-top:-18px;background:linear-gradient(to top,rgba(255,240,200,0),#fff6d6);border-radius:2px;transform-origin:50% 100%;opacity:0}',
    '#cein .sp b{position:absolute;left:-46px;top:-46px;width:92px;height:92px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,252,235,.95),rgba(255,220,150,.4) 38%,transparent 70%);opacity:0}',
    '#cein .sk{position:absolute;left:max(16px,env(safe-area-inset-left));bottom:max(16px,env(safe-area-inset-bottom));font:500 14px/1 Archivo,system-ui,-apple-system,sans-serif;color:rgba(255,255,255,.7);background:rgba(4,6,15,.4);border:1px solid rgba(255,255,255,.24);border-radius:999px;padding:10px 16px;cursor:pointer;z-index:3}'
  ].join('\n');

  function mount() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var el = document.createElement('div'); el.id = 'cein'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Electricidad Casa Edel');
    var rays = ''; for (var i = 0; i < 7; i++) rays += '<i></i>';
    el.innerHTML = '<div class="rm"></div><div class="lg"><img alt="" src="img/logo-light.png"></div>' +
      '<div class="hd"><img class="p1" alt="" src="navidad/mano-1.webp"><img class="p2" alt="" src="navidad/mano-2.webp"><div class="sp"><b></b>' + rays + '</div></div><button type="button" class="sk">Saltar</button>';
    document.body.appendChild(el);
    if (pre.parentNode) pre.remove();
    var root = document.documentElement, prevOv = root.style.overflow; root.style.overflow = 'hidden';
    var rm = el.querySelector('.rm'), lg = el.querySelector('.lg'), logo = lg.querySelector('img'), hd = el.querySelector('.hd'), skip = el.querySelector('.sk');
    var timers = [], done = false, leaving = false, run = true;
    function after(ms, fn) { timers.push(setTimeout(fn, ms)); }
    function finish() { if (done) return; done = true; timers.forEach(clearTimeout); run = false; el.remove(); st.remove(); root.style.overflow = prevOv; root.classList.remove('intro-on'); try { dispatchEvent(new Event('ce-intro-done')); } catch (e) {} }

    var portrait = innerWidth / innerHeight < .8;
    if (portrait) { hd.style.height = 'min(50vh,460px)'; hd.style.right = '-6vw'; lg.style.top = '30%'; lg.style.width = '86vw'; }

    /* ---- tiempos (ms) ---- */
    var IN = 350, SNAP = 1750;
    // luz de la sala: antes del chasquido apenas una penumbra; con el chasquido arranca a los tirones y queda firme
    var LUZ = [[0, .16], [SNAP, 1], [SNAP + 55, .05], [SNAP + 190, .8], [SNAP + 235, .1], [SNAP + 430, 1], [SNAP + 600, .7], [SNAP + 630, 1]];
    var END = SNAP + 2500;
    function luz(t) { var v = 0; for (var i = 0; i < LUZ.length; i++) { if (t >= LUZ[i][0]) v = LUZ[i][1]; else break; } return v; }

    /* ---- la mano: entra, toma impulso, chasquea y se va ---- */
    var T = function (x, y, r) { return 'translate(' + x + '%,' + y + '%) rotate(' + r + 'deg)'; };
    hd.animate([{ transform: T(40, 78, 16) }, { transform: T(0, 0, 0) }], { duration: 900, delay: IN, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'both' });
    hd.animate([{ transform: T(0, 0, 0) }, { transform: T(.6, -2.4, -3) }], { duration: 380, delay: SNAP - 420, easing: 'ease-in-out', fill: 'forwards' });           // impulso
    after(SNAP, function () { hd.classList.add('snap'); });                                                                                                   // el dedo mayor golpea la palma
    hd.animate([{ transform: T(.6, -2.4, -3), filter: 'blur(0)' }, { transform: T(-1.4, 2.2, 4.5), filter: 'blur(2.2px)', offset: .35 }, { transform: T(-.4, .8, 2), filter: 'blur(0)', offset: .7 }, { transform: T(0, 0, 0), filter: 'blur(0)' }],
      { duration: 260, delay: SNAP - 25, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
    hd.animate([{ transform: T(0, 0, 0), opacity: 1 }, { transform: T(34, 86, 14), opacity: 1 }], { duration: 800, delay: SNAP + 900, easing: 'cubic-bezier(.6,0,.8,.4)', fill: 'forwards' });
    var sp = hd.querySelector('.sp');
    sp.querySelector('b').animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1)', offset: .3 }, { opacity: 0, transform: 'scale(1.4)' }], { duration: 220, delay: SNAP - 10, easing: 'ease-out', fill: 'both' });
    Array.prototype.forEach.call(sp.querySelectorAll('i'), function (r, i) { var a = -70 + i * 27; r.animate([{ opacity: 0, transform: 'rotate(' + a + 'deg) translateY(-8px) scaleY(.3)' }, { opacity: 1, transform: 'rotate(' + a + 'deg) translateY(-22px) scaleY(1)', offset: .35 }, { opacity: 0, transform: 'rotate(' + a + 'deg) translateY(-46px) scaleY(.4)' }], { duration: 280, delay: SNAP, easing: 'ease-out', fill: 'both' }); });

    /* ---- luz y logo ---- */
    var t0 = performance.now();
    (function tick(now) { if (!run) return; var t = now - t0, L = luz(t);
      rm.style.opacity = L; hd.style.filter || 0; hd.style.opacity = t < SNAP ? Math.min(1, .55 + L * 2.8) : Math.max(.25, L);
      if (t >= SNAP) { logo.style.opacity = L.toFixed(3); lg.style.setProperty('--l', L.toFixed(3)); }
      requestAnimationFrame(tick); })(t0);
    logo.animate([{ transform: 'scale(.965)' }, { transform: 'scale(1)' }], { duration: 900, delay: SNAP, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' });

    function leave(fast) {
      if (leaving) return; leaving = true; skip.style.display = 'none'; el.style.pointerEvents = 'none';
      var D = fast ? 420 : 950, ease = 'cubic-bezier(.7,0,.2,1)';
      var target = document.querySelector('header .mark img'), tr = target && target.getBoundingClientRect(), sr = lg.getBoundingClientRect();
      if (!fast && tr && tr.width > 20 && sr.width > 20 && tr.bottom > 0) {
        var k = tr.width / sr.width, dx = (tr.left + tr.width / 2) - (sr.left + sr.width / 2), dy = (tr.top + tr.height / 2) - (sr.top + sr.height / 2);
        target.style.visibility = 'hidden'; run = false; logo.style.opacity = 1; lg.style.setProperty('--l', 0);
        lg.animate([{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-50%,-50%) translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + k.toFixed(4) + ')' }], { duration: D, easing: ease, fill: 'forwards' });
        rm.animate([{ opacity: 1 }, { opacity: 0 }], { duration: D * .8, easing: 'ease-in-out', fill: 'forwards' }); hd.style.display = 'none';
        el.animate([{ backgroundColor: BG }, { backgroundColor: 'rgba(4,6,15,0)' }], { duration: D * .8, delay: D * .1, easing: 'ease-in-out', fill: 'forwards' });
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
