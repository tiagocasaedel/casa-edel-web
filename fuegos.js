/* Casa Edel · fuegos artificiales (28/12/2026). Motor chico sobre canvas, sin librerías.
   Lo usan la entrada (intro-v5.js) y la portada (fin-de-ano.js). CEF(canvas) → { size, rocket, burst, write, release, step, sample } */
window.CEF = function(cv, o){
  'use strict';
  o = o || {};
  var cx = cv.getContext('2d'), W = 0, H = 0, S = [], R = [], T = [], G = [], q = o.q || 1, slow = 0;
  /* pocos colores: oro (el que manda), crema, rojo de la marca y azul eléctrico */
  var PAL = { oro: [255, 196, 104], crema: [255, 238, 210], rojo: [255, 84, 66], azul: [120, 160, 255] };
  var rnd = function(a, b){ return a + Math.random() * (b - a); };
  var glow = function(c, core){ var s = document.createElement('canvas'), n = 64; s.width = s.height = n; var g = s.getContext('2d'), r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2), k = c.join(',');
    if (core){ r.addColorStop(0, 'rgba(255,252,244,1)'); r.addColorStop(.13, 'rgba(255,244,222,1)'); r.addColorStop(.24, 'rgba(' + k + ',.62)'); r.addColorStop(.5, 'rgba(' + k + ',.13)'); }
    else { r.addColorStop(0, 'rgba(' + k + ',.55)'); r.addColorStop(.35, 'rgba(' + k + ',.2)'); r.addColorStop(.7, 'rgba(' + k + ',.05)'); }
    r.addColorStop(1, 'rgba(' + k + ',0)'); g.fillStyle = r; g.fillRect(0, 0, n, n); return s; };
  var DOT = {}, HALO = {}; Object.keys(PAL).forEach(function(k){ DOT[k] = glow(PAL[k], 1); HALO[k] = glow({ oro: [255, 146, 48], crema: [255, 190, 110], rojo: [255, 60, 44], azul: [84, 122, 255] }[k]); });

  var A = {
    get w(){ return W; }, get h(){ return H; }, get busy(){ return S.length + R.length + T.length + G.length; },
    size: function(){ var d = Math.min(devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); cx.setTransform(d, 0, 0, d, 0, 0); },
    /* sube desde abajo, frena y explota */
    rocket: function(x, y, p, cb){ p = p || {}; R.push({ x0: x + rnd(-.09, .09) * W, y0: H + 12, x: x, y: y, t: 0, d: p.up || rnd(.8, 1.05), w: rnd(-6, 6), p: p, cb: cb, px: 0, py: 0 }); },
    burst: function(x, y, p){
      p = p || {}; var c = p.c || 'oro', k = p.k || 'peonia', r = p.r || 170, n = Math.round((p.n || (k === 'sauce' ? 96 : 120)) * q), i, a, u, z, v;
      G.push({ x: x, y: y, r: r * 3.1, c: c, t: 0, d: .95, a: p.g || .5 }, { x: x, y: y, r: r * .7, c: 'crema', t: 0, d: .2, a: 1 });
      for (i = 0; i < n; i++){
        a = 6.2832 * i / n + rnd(-.05, .05);
        /* cáscara esférica vista de frente: así no queda un anillo plano */
        z = k === 'anillo' ? 1 : Math.sqrt(1 - Math.pow(rnd(-.94, .94), 2)); u = rnd(.93, 1.05) * z;
        v = r * (k === 'sauce' ? 1.75 : 2.35) * u;
        S.push({ x: x, y: y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * (k === 'anillo' ? .55 : 1), t: 0, l: k === 'sauce' ? rnd(1.7, 2.5) : rnd(1.05, 1.6), c: p.c2 && i % 3 === 0 ? p.c2 : c, dr: k === 'sauce' ? 1.75 : 2.35, g: k === 'sauce' ? 88 : 52, tail: k === 'sauce' ? .16 : .24, s: rnd(1.3, 2.3), f: Math.random() * 9 });
      }
      if (k === 'corazon' || p.pistilo) for (i = 0; i < 22 * q; i++){ a = Math.random() * 6.2832; v = r * rnd(.3, .85); S.push({ x: x, y: y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, l: rnd(.7, 1.1), c: 'crema', dr: 2.2, g: 40, tail: .16, s: 1.2, f: Math.random() * 9 }); }
      if (o.onburst) o.onburst(x, y, c, r);
    },
    /* puntos de un dibujo (texto o logo) repartidos parejo: pinta en un canvas aparte y toma una muestra */
    sample: function(w, h, paint, max){
      var s = document.createElement('canvas'); w = s.width = Math.ceil(w); h = s.height = Math.ceil(h); var g = s.getContext('2d', { willReadFrequently: true }); paint(g, w, h);
      var d = g.getImageData(0, 0, w, h).data, ar = 0, i, x, y, out = []; for (i = 3; i < d.length; i += 4) if (d[i] > 120) ar++;
      var st = Math.max(2.1, Math.sqrt(ar / max)), row = 0;
      for (y = st / 2; y < h; y += st * .87, row++) for (x = (row % 2 ? st : st / 2); x < w; x += st) if (d[((y | 0) * w + (x | 0)) * 4 + 3] > 120) out.push([x + rnd(-.16, .16) * st, y + rnd(-.16, .16) * st]);
      return { pts: out, step: st };
    },
    /* la explosión se abre y las mismas chispas van a su lugar */
    write: function(sm, ox, oy, fx, fy, p){
      p = p || {}; var r = p.r || 230, big = Math.max(3.4, Math.min(11, sm.step * 1.42));
      G.push({ x: fx, y: fy, r: r * 3.4, c: 'oro', t: 0, d: 1.3, a: .6 }, { x: fx, y: fy, r: r * .8, c: 'crema', t: 0, d: .24, a: 1 });
      for (var j = 0, m = 130 * q; j < m; j++){ var b = Math.random() * 6.2832, v = r * 2.9 * Math.sqrt(1 - Math.pow(rnd(-.9, .9), 2)); S.push({ x: fx, y: fy, px: fx, py: fy, vx: Math.cos(b) * v, vy: Math.sin(b) * v, t: 0, l: rnd(.9, 1.7), c: Math.random() < .25 ? 'crema' : 'oro', dr: 2.1, g: 70, tail: .14, s: rnd(1.3, 2.2), f: Math.random() * 9 }); }
      sm.pts.forEach(function(q){ var a = Math.random() * 6.2832, u = r * (.12 + 1.0 * Math.sqrt(1 - Math.pow(rnd(-.97, .97), 2))) * rnd(.72, 1.06); T.push({ fx: fx, fy: fy, ex: fx + Math.cos(a) * u, ey: fy + Math.sin(a) * u, x: ox + q[0], y: oy + q[1], t: 0, dl: rnd(.16, .5), d: rnd(.55, .85), f: Math.random() * 6.28, fs: rnd(2, 6), s: big * rnd(.8, 1.18), c: Math.random() < .8 ? 'oro' : 'crema', cx: 0, cy: 0 }); });
      if (o.onburst) o.onburst(fx, fy, 'oro', r);
    },
    /* lo escrito se suelta y cae como brasas, de izquierda a derecha */
    release: function(p){
      p = p || {}; var a = 1e9, b = -1e9; T.forEach(function(k){ if (k.rel == null){ a = Math.min(a, k.x); b = Math.max(b, k.x); } });
      T.forEach(function(k){ if (k.rel == null){ k.rel = -((k.x - a) / Math.max(1, b - a)) * (p.sweep == null ? .45 : p.sweep) - Math.random() * .12; k.rl = p.fast ? rnd(.25, .5) : rnd(.55, 1.15); k.vx = rnd(-26, 26); k.vy = rnd(-46, 12); } });
    },
    clear: function(){ S.length = R.length = T.length = G.length = 0; cx.clearRect(0, 0, W, H); },
    step: function(dt){
      /* si el equipo no da, se achican las próximas explosiones */
      if (dt > .03) { if (++slow > 40 && q > .45){ q *= .7; slow = 0; } } else if (slow) slow -= .25;
      dt = Math.min(dt, .04); cx.clearRect(0, 0, W, H); cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round';
      var i, k, e, z, c;
      for (i = G.length - 1; i >= 0; i--){ k = G[i]; k.t += dt; e = 1 - k.t / k.d; if (e <= 0){ G.splice(i, 1); continue; } cx.globalAlpha = k.a * e * e; z = k.r * (1.08 - .16 * e); cx.drawImage(HALO[k.c], k.x - z, k.y - z, z * 2, z * 2); }
      for (i = R.length - 1; i >= 0; i--){
        k = R[i]; k.t += dt; e = Math.min(1, k.t / k.d); z = 1 - Math.pow(1 - e, 1.9);
        var x = k.x0 + (k.x - k.x0) * z + Math.sin(e * 15) * k.w * (1 - e), y = k.y0 + (k.y - k.y0) * z;
        for (c = 0; c < 2; c++) if (Math.random() < .8) S.push({ x: x, y: y + c * 4, px: x, py: y, vx: rnd(-14, 14), vy: rnd(16, 70), t: 0, l: rnd(.25, .6), c: 'oro', dr: 1.5, g: 40, tail: .3, s: rnd(.6, 1.1), f: 0 });
        cx.globalAlpha = 1; cx.drawImage(DOT.oro, x - 13, y - 13, 26, 26);
        if (e >= 1){ R.splice(i, 1); if (k.cb) k.cb(k.x, k.y); else A.burst(k.x, k.y, k.p); }
      }
      for (i = S.length - 1; i >= 0; i--){
        k = S[i]; k.t += dt; if (k.t >= k.l){ S[i] = S[S.length - 1]; S.pop(); continue; }
        e = Math.exp(-k.dr * dt); k.vx *= e; k.vy = k.vy * e + k.g * dt; k.x += k.vx * dt; k.y += k.vy * dt; z = 1 - Math.pow(k.tail, dt * 3.1); k.px += (k.x - k.px) * z; k.py += (k.y - k.py) * z;
        e = 1 - k.t / k.l; c = PAL[k.c]; var hot = k.t < .16 ? 1 - k.t / .16 : 0, al = Math.min(1, e * 1.7); if (e < .42) al *= .45 + .55 * Math.abs(Math.sin(k.t * 26 + k.f));
        cx.globalAlpha = al * .62; cx.strokeStyle = 'rgb(' + c + ')'; cx.lineWidth = k.s * (.5 + .5 * e); cx.beginPath(); cx.moveTo(k.px, k.py); cx.lineTo(k.x, k.y); cx.stroke();
        cx.globalAlpha = al; z = k.s * (2.5 + hot * 3) * (.6 + .4 * e) + 1.4; cx.drawImage(DOT[hot > .4 ? 'crema' : k.c], k.x - z, k.y - z, z * 2, z * 2);
      }
      for (i = T.length - 1; i >= 0; i--){
        k = T[i]; k.t += dt; al = 1;
        if (k.rel != null){ k.rel += dt; if (k.rel > 0){ k.vy += 210 * dt; k.vx *= 1 - .9 * dt; k.x += k.vx * dt; k.y += k.vy * dt; al = 1 - k.rel / k.rl; if (al <= 0){ T[i] = T[T.length - 1]; T.pop(); continue; } } }
        e = 1 - Math.pow(1 - Math.min(1, k.t / .42), 3); var bx = k.fx + (k.ex - k.fx) * e, by = k.fy + (k.ey - k.fy) * e + 16 * k.t * k.t;
        z = Math.max(0, Math.min(1, (k.t - k.dl) / k.d)); z = z < .5 ? 4 * z * z * z : 1 - Math.pow(-2 * z + 2, 3) / 2;
        k.cx = bx + (k.x - bx) * z; k.cy = by + (k.y - by) * z;
        cx.globalAlpha = al * (z < 1 ? .9 : .68 + .32 * Math.sin(k.t * k.fs + k.f)); e = k.s * (z < 1 ? 1.15 : 1); cx.drawImage(DOT[k.c], k.cx - e, k.cy - e, e * 2, e * 2);
      }
      cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
    }
  };
  A.size(); return A;
};
