/* Casa Edel · intro v4. El logo en crema, quieto, sobre el azul de la web; las letras se van convirtiendo
   en cosas del oficio en rojo (llave Allen, escalera, foco, cable, ficha, pinza, martillo, destornillador).
   Al final el logo estalla y el fondo se abre al medio como un telón.
   Una vez por visita. Se saltea tocando la pantalla. Respeta "reducir movimiento". */
(function () {
  var KEY = 'ce-intro-v4', FORCE = /[?&]intro\b/.test(location.search);
  if (!FORCE) { try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, '1'); } catch (e) {} }
  var M = {"W":1100,"H":296,"SW":1962,"SH":184,"t":[{"n":"C","sx":0,"w":95,"h":132,"x":6,"y":124},{"n":"A1","sx":99,"w":90,"h":128,"x":81,"y":126},{"n":"S","sx":193,"w":94,"h":133,"x":172,"y":124},{"n":"A2","sx":291,"w":106,"h":160,"x":245,"y":126},{"n":"E1","sx":401,"w":235,"h":183,"x":339,"y":106},{"n":"D","sx":640,"w":225,"h":183,"x":533,"y":106},{"n":"E2","sx":869,"w":241,"h":184,"x":708,"y":106},{"n":"L","sx":1114,"w":185,"h":183,"x":909,"y":106},{"n":"e0","sx":1303,"w":157,"h":76,"x":277,"y":7},{"n":"e1","sx":1464,"w":164,"h":79,"x":424,"y":5},{"n":"e2","sx":1632,"w":37,"h":76,"x":578,"y":7},{"n":"e3","sx":1673,"w":88,"h":80,"x":606,"y":5},{"n":"e4","sx":1765,"w":65,"h":76,"x":681,"y":7},{"n":"e5","sx":1834,"w":54,"h":74,"x":741,"y":9},{"n":"e6","sx":1892,"w":66,"h":76,"x":796,"y":7}]};
  var SPRITE = 'img/intro-logo-blanco.webp';
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var BG = '#060918', INK = '#e2463d', CREAM = '#f3ead8';

  /* siluetas planas, dibujadas en un cuadro de 100 x 100 */
  var st = 'fill="none" stroke="' + INK + '" stroke-linecap="round" stroke-linejoin="round"';
  var OBJ = {
    /* llave Allen */
    L: '<path ' + st + ' stroke-width="13" d="M30 9V78q0 12 12 12H88"/>',
    /* escalera tijera */
    A2: '<path ' + st + ' stroke-width="8" d="M27 96 46 8M73 96 54 8M33 72h34M38 50h24M43 28h14"/><rect x="40" y="3" width="20" height="9" rx="2" fill="' + INK + '"/>',
    /* foco */
    D: '<circle cx="50" cy="38" r="31" fill="' + INK + '"/><path fill="' + INK + '" d="M33 60q6 10 6 18h22q0-8 6-18z"/><rect x="38" y="81" width="24" height="5" rx="2.5" fill="' + INK + '"/><rect x="40" y="88" width="20" height="5" rx="2.5" fill="' + INK + '"/><rect x="45" y="95" width="10" height="4" rx="2" fill="' + INK + '"/>',
    /* alargue enrollado, con su ficha */
    S: '<path ' + st + ' stroke-width="10" d="M66 20C16 20 18 52 50 52s34 32-22 32"/><rect x="64" y="10" width="18" height="20" rx="4" fill="' + INK + '"/><path ' + st + ' stroke-width="4" d="M82 15h9M82 25h9"/>',
    /* ficha de tres patas */
    E1: '<path ' + st + ' stroke-width="7" d="M36 8v26M64 8v26M50 4v30"/><rect x="26" y="30" width="48" height="42" rx="12" fill="' + INK + '"/><path ' + st + ' stroke-width="9" d="M50 72v24"/>',
    /* pinza amperométrica */
    C: '<path ' + st + ' stroke-width="11" d="M38 44A24 24 0 1 1 66 42"/><rect x="33" y="46" width="34" height="50" rx="9" fill="' + INK + '"/><rect x="40" y="56" width="20" height="11" rx="2" fill="' + BG + '"/><circle cx="50" cy="80" r="6" fill="' + BG + '"/>',
    /* martillo */
    E2: '<path fill="' + INK + '" d="M14 14q0-6 6-6h44q14 0 22 12l-6 6q-6-6-14-6v8H20q-6 0-6-6z"/><rect x="42" y="26" width="14" height="70" rx="6" fill="' + INK + '"/>',
    /* destornillador */
    A1: '<rect x="37" y="4" width="26" height="42" rx="11" fill="' + INK + '"/><rect x="45" y="44" width="10" height="38" fill="' + INK + '"/><path fill="' + INK + '" d="M45 80h10l-2 16h-6z"/>'
  };
  var ORDER = ['L', 'A2', 'D', 'S', 'E1', 'C', 'E2', 'A1'];

  /* la página todavía no tiene <body> cuando corre este script: se tapa hasta montar la intro */
  var pre = document.createElement('style');
  pre.textContent = 'html{background:' + BG + '}body>:not(#cei3){visibility:hidden}';
  document.head.appendChild(pre);
  document.documentElement.classList.add('intro-on');

  var css = [
    '#cei3,#cei3 *{box-sizing:border-box;margin:0;padding:0;animation:none;transition:none}',
    '#cei3{position:fixed;inset:0;z-index:2147483000;background:transparent;display:grid;place-items:center;overflow:hidden;cursor:pointer;-webkit-tap-highlight-color:transparent;will-change:transform}',
    '#cei3 .c4p{position:absolute;top:0;bottom:0;width:50.2%;background:' + BG + ';will-change:transform}',
    '#cei3 .c4p.a{left:0}', '#cei3 .c4p.b{right:0}',
    '#cei3 .c4s{position:relative;width:min(84vw,820px);aspect-ratio:' + M.W + '/' + M.H + ';will-change:transform}',
    '#cei3 .c4l{position:absolute;overflow:hidden;will-change:transform}',
    '#cei3 .c4l img{position:absolute;top:0;left:0;height:100%;max-width:none;filter:sepia(.35) saturate(.7) brightness(.97);user-select:none;-webkit-user-drag:none;pointer-events:none}',
    '#cei3 .c4o{position:absolute;overflow:visible;transform:scale(0);will-change:transform}',
    '#cei3 .c4o svg{display:block;width:100%;height:100%;overflow:visible}',
    '#cei3 .c4x{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));font:500 13px/1 system-ui,-apple-system,sans-serif;color:rgba(255,255,255,.85);background:transparent;border:1px solid rgba(255,255,255,.4);border-radius:999px;padding:9px 14px;cursor:pointer}'
  ].join('\n');

  function mount() {
    var sty = document.createElement('style'); sty.textContent = css; document.head.appendChild(sty);
    var el = document.createElement('div'); el.id = 'cei3'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Electricidad Casa Edel');
    var pa = document.createElement('div'); pa.className = 'c4p a'; var pb = document.createElement('div'); pb.className = 'c4p b'; el.appendChild(pa); el.appendChild(pb);
    var stage = document.createElement('div'); stage.className = 'c4s'; el.appendChild(stage);
    var skip = document.createElement('button'); skip.type = 'button'; skip.className = 'c4x'; skip.textContent = 'Saltar'; el.appendChild(skip);
    document.body.appendChild(el);
    if (pre.parentNode) pre.remove();
    var root = document.documentElement, prevOv = root.style.overflow; root.style.overflow = 'hidden';

    var L = {};
    M.t.forEach(function (t) {
      var d = document.createElement('div'); d.className = 'c4l';
      d.style.left = (t.x / M.W * 100) + '%'; d.style.top = (t.y / M.H * 100) + '%';
      d.style.width = (t.w / M.W * 100) + '%'; d.style.height = (t.h / M.H * 100) + '%';
      var i = document.createElement('img'); i.alt = ''; i.src = SPRITE; i.decoding = 'sync';
      i.style.width = (M.SW / t.w * 100) + '%'; i.style.height = (M.SH / t.h * 100) + '%'; i.style.left = (-t.sx / t.w * 100) + '%';
      d.appendChild(i); stage.appendChild(d);
      var o = null;
      if (OBJ[t.n]) {
        /* la silueta ocupa un cuadrado del alto de la letra, centrado sobre ella */
        var side = t.h * 1.22, cx = t.x + t.w / 2, cy = t.y + t.h / 2;
        o = document.createElement('div'); o.className = 'c4o';
        o.style.left = ((cx - side / 2) / M.W * 100) + '%'; o.style.top = ((cy - side / 2) / M.H * 100) + '%';
        o.style.width = (side / M.W * 100) + '%'; o.style.height = (side / M.H * 100) + '%';
        o.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true">' + OBJ[t.n] + '</svg>';
        stage.appendChild(o);
      }
      L[t.n] = { el: d, obj: o, t: t };
    });

    var done = false, timers = [];
    function finish() {
      if (done) return; done = true; timers.forEach(clearTimeout);
      el.remove(); sty.remove(); root.style.overflow = prevOv; root.classList.remove('intro-on');
    }
    function after(ms, fn) { timers.push(setTimeout(fn, ms)); }
    var leaving = false;
    function leave(fast) {
      if (leaving) return; leaving = true;
      var X = fast ? 0 : 380, D = fast ? 480 : 820, ease = 'cubic-bezier(.76,0,.24,1)';
      /* el logo estalla: cada letra sale disparada desde el centro */
      if (!fast && !REDUCE) Object.keys(L).forEach(function (k, i) {
        var T = L[k].t, dx = (T.x + T.w / 2) / M.W - .5, dy = (T.y + T.h / 2) / M.H - .5;
        var len = Math.sqrt(dx * dx + dy * dy) || .1, r = stage.offsetWidth * (1.1 + (i % 3) * .25);
        var to = 'translate(' + (dx / len * r).toFixed(0) + 'px,' + (dy / len * r * .8 - 40).toFixed(0) + 'px) rotate(' + ((i % 2 ? 1 : -1) * (30 + i * 9)) + 'deg) scale(1.9)';
        [L[k].el, L[k].obj].forEach(function (n) { if (n) n.animate([{ opacity: 1 }, { transform: to, opacity: 0 }], { duration: X + 160, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards', composite: 'replace' }); });
      });
      else stage.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
      /* y el fondo se abre al medio, como un telón */
      pa.animate([{ transform: 'none' }, { transform: 'translateX(-101%)' }], { duration: D, delay: X * .55, easing: ease, fill: 'forwards' });
      pb.animate([{ transform: 'none' }, { transform: 'translateX(101%)' }], { duration: D, delay: X * .55, easing: ease, fill: 'forwards' });
      setTimeout(function () { el.style.pointerEvents = 'none'; }, X * .55 + D * .5);
      setTimeout(finish, X * .55 + D + 30);
    }
    el.addEventListener('click', function () { leave(true); });
    var loaded = document.readyState === 'complete';
    if (!loaded) addEventListener('load', function () { loaded = true; }, { once: true });
    function leaveWhenLoaded() { if (loaded) leave(); else { addEventListener('load', function () { leave(); }, { once: true }); after(3000, leave); } }

    if (REDUCE) { after(900, leaveWhenLoaded); return; }

    /* entra el logo y se queda quieto, al centro */
    var t = 0, STEP = 300, HOLD = 560, pop = 'cubic-bezier(.3,1.5,.5,1)';
    stage.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' });
    t += 620;
    /* las letras se van cambiando por las siluetas; siempre hay una o dos cambiadas a la vez */
    ORDER.concat(['D', 'L']).forEach(function (n) {
      var it = L[n];
      it.el.animate([{ transform: 'scale(1)' }, { transform: 'scale(0)' }], { duration: 120, delay: t, easing: 'ease-in', fill: 'forwards' });
      it.obj.animate([{ transform: 'scale(.2) rotate(-16deg)' }, { transform: 'scale(1) rotate(0deg)' }], { duration: 260, delay: t + 70, easing: pop, fill: 'forwards' });
      it.obj.animate([{ transform: 'scale(1)' }, { transform: 'scale(0)' }], { duration: 110, delay: t + HOLD, easing: 'ease-in', fill: 'forwards' });
      it.el.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 220, delay: t + HOLD + 50, easing: pop, fill: 'forwards' });
      t += STEP;
    });
    t += HOLD;

    after(t + 350, leaveWhenLoaded);
    after(9000, function () { leave(true); });
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount, { once: true });
})();
