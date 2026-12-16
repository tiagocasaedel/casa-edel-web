/* Arbolito de Navidad dibujado por código (sin modelo): un pino de ramas finas, una guirnalda de luces en espiral
   que se prenden y apagan por secuencias, y la estrella. Gira despacio y se puede arrastrar. */
import * as THREE from './three.min.js';
import { RoomEnvironment } from './RoomEnvironment.js';

export function start(box, onReady){
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.08;
  const cv = r.domElement; cv.className = 'nv3-cv'; box.appendChild(cv);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55; pm.dispose();
  const key = new THREE.DirectionalLight(0xfff0dc, 2.1); key.position.set(-5, 8, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0x86a8ff, 1.9); rim.position.set(6, 5, -7); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(26, 1, .1, 100), pivot = new THREE.Group(); scene.add(pivot);
  let w = 0, h = 0;
  function size(){ w = box.clientWidth; h = box.clientHeight; if (!w || !h) return; r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); r.setSize(w, h, false); cam.aspect = w / h;
    const vf = cam.fov * Math.PI / 180, need = Math.max(6.9 / 2 / Math.tan(vf / 2), 4.7 / 2 / Math.tan(vf / 2) / cam.aspect); cam.position.set(0, 3.5, need * 1.03); cam.lookAt(0, 2.95, 0); cam.updateProjectionMatrix(); }
  size();
  let seed = 20261224; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cl = t => t < 0 ? 0 : t > 1 ? 1 : t, back = t => { const c = 1.3; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

  /* ---- rama: una textura de agujas dibujada en un lienzo ---- */
  const fc = document.createElement('canvas'); fc.width = 256; fc.height = 512; { const x = fc.getContext('2d'); x.lineCap = 'round';
    const twig = (x0, y0, ang, len, wid) => { const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len, n = Math.round(len / 2.1);
      x.strokeStyle = '#2b2116'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
      for (let i = 0; i <= n; i++){ const t = i / n, px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t, taper = Math.sin(Math.min(1, t * 1.25 + .12) * Math.PI) * .55 + .45 * (1 - t);
        for (const sgn of [-1, 1]){ const a = ang + sgn * (.62 + R() * .32), l = wid * taper * (.75 + R() * .5), tipc = t > .72 ? 30 : 0, g = 58 + R() * 62 + tipc | 0;
          x.strokeStyle = 'rgb(' + (g * .30 + tipc * .3 | 0) + ',' + g + ',' + (g * .58 | 0) + ')'; x.lineWidth = 1.5 + R() * 1.1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); } } };
    twig(128, 512, -Math.PI / 2, 500, 34);
    for (let i = 0; i < 4; i++){ const y = 440 - i * 92, l = 150 - i * 26; twig(128, y, -Math.PI / 2 - .62, l, 26); twig(128, y - 30, -Math.PI / 2 + .62, l, 26); } }
  const ftex = new THREE.CanvasTexture(fc); ftex.colorSpace = THREE.SRGBColorSpace; ftex.anisotropy = 4;
  const fmat = new THREE.MeshStandardMaterial({ map: ftex, alphaTest: .35, side: THREE.DoubleSide, roughness: .85, metalness: 0 });
  // dos planos cruzados por rama, con el origen en la base
  const fg = (() => { const a = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), b = a.clone().rotateY(Math.PI / 2);
    const g = new THREE.BufferGeometry(), pos = [...a.attributes.position.array, ...b.attributes.position.array], uv = [...a.attributes.uv.array, ...b.attributes.uv.array], nor = [...a.attributes.normal.array, ...b.attributes.normal.array];
    const idx = [...a.index.array, ...Array.from(b.index.array, v => v + 4)];
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g; })();

  const tree = new THREE.Group(); pivot.add(tree);
  const Y0 = .95, Y1 = 5.75, RB = 2.05, prof = y => RB * Math.pow(1 - (y - Y0) / (Y1 - Y0), .92);
  const NB = 2600, fronds = new THREE.InstancedMesh(fg, fmat, NB), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color(), q2 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < NB; i++){ const u = Math.pow(R(), .7), y = Y0 + (Y1 - Y0 - .3) * u, rr = prof(y), an = i * 2.39996 + R() * .5;
    const depth = Math.pow(R(), .55), len = (.42 + rr * .3) * (.8 + R() * .4), droop = .5 + R() * .28 - u * .12;
    const tipR = rr * (.42 + .58 * depth), base = Math.max(.02, tipR - len * Math.cos(droop) * .9);
    p.set(Math.cos(an) * base, y + len * Math.sin(droop) * .6, Math.sin(an) * base);
    e.set(0, -an, -(Math.PI / 2 + droop), 'YZX'); q.setFromEuler(e); q.multiply(q2.setFromAxisAngle(UP, R() * Math.PI));
    sc.set(len * .5, len, len * .5); m4.compose(p, q, sc); fronds.setMatrixAt(i, m4);
    const b = .22 + depth * .82 + (R() - .5) * .16; col.setRGB(b * .86, b, b * .98); fronds.setColorAt(i, col); }
  // punta
  for (let i = 0; i < 0; i++){}
  tree.add(fronds);
  const core = new THREE.Mesh(new THREE.ConeGeometry(RB * .5, Y1 - Y0 - .5, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0x06180e, roughness: 1 })); core.position.y = Y0 + .1 + (Y1 - Y0 - .5) / 2; tree.add(core);
  const tip = new THREE.Mesh(fg, fmat); tip.scale.set(.3, .62, .3); tip.position.y = Y1 - .5; tree.add(tip);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.13, .17, 1.1, 14), new THREE.MeshStandardMaterial({ color: 0x4a3222, roughness: .9 })); trunk.position.y = .62; tree.add(trunk);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.52, .4, .62, 40), new THREE.MeshStandardMaterial({ color: 0xb3201a, roughness: .45 })); pot.position.y = .31; tree.add(pot);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(.53, .045, 10, 48), pot.material); lip.rotation.x = Math.PI / 2; lip.position.y = .62; tree.add(lip);
  const soil = new THREE.Mesh(new THREE.CircleGeometry(.5, 32), new THREE.MeshStandardMaterial({ color: 0x1c130d, roughness: 1 })); soil.rotation.x = -Math.PI / 2; soil.position.y = .6; tree.add(soil);

  /* ---- estrella ---- */
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++){ const a = i / 10 * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? .15 : .36; i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } sh.closePath();
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: true, bevelThickness: .05, bevelSize: .035, bevelSegments: 2 }).translate(0, 0, -.035),
    new THREE.MeshStandardMaterial({ color: 0xf2c14e, metalness: .85, roughness: .28, emissive: 0xffb43a, emissiveIntensity: .25 })); star.position.y = Y1 + .2; tree.add(star);

  /* ---- colgantes: productos en miniatura que cuelgan de las ramas ---- */
  const ORN = [], tl = new THREE.TextureLoader(), base = new URL('.', import.meta.url).href, gold = new THREE.LineBasicMaterial({ color: 0xd9b25c });
  const KIND = [['termica', .36], ['pinza', .5], ['led', .38], ['disyuntor', .36], ['cable', .62], ['llave', .32]];
  const mats = KIND.map(k => { const t = tl.load(base + 'o-' + k[0] + '.webp'); t.colorSpace = THREE.SRGBColorSpace; return new THREE.SpriteMaterial({ map: t, transparent: true, alphaTest: .08, toneMapped: false }); });
  const NO = 18; for (let i = 0; i < NO; i++){ const u = .06 + .8 * (i + .5) / NO, y = Y0 + (Y1 - Y0) * u, rr = prof(y) * 1.0 + .1, an = i * 2.39996 + .6, ki = i % KIND.length, hh = .6 + (i % 3) * .06, ww = hh * KIND[ki][1] / .5 * 1;
    const m = mats[ki].clone(); m.map = mats[ki].map; const s = new THREE.Sprite(m); s.center.set(.5, 1); const top = new THREE.Vector3(Math.cos(an) * rr, y, Math.sin(an) * rr);
    s.position.copy(top).y -= .16; s.userData.h = hh; s.scale.set(hh * .5, hh, 1); tree.add(s);
    mats[ki].map.addEventListener && 0; tl.manager.onLoad = () => ORN.forEach(o => { const im = o.s.material.map.image; if (im && im.width) o.s.scale.set(o.s.userData.h * im.width / im.height, o.s.userData.h, 1); });
    tree.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([top, top.clone().setY(top.y - .17)]), gold));
    ORN.push({ s, f: 1.1 + (i % 5) * .17, ph: i * 1.9 }); }

  /* ---- luces ---- */
  const gc = document.createElement('canvas'); gc.width = gc.height = 96; { const x = gc.getContext('2d'), gr = x.createRadialGradient(48, 48, 0, 48, 48, 48);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.2, 'rgba(255,255,255,.55)'); gr.addColorStop(.55, 'rgba(255,255,255,.13)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 96, 96); }
  const gtex = new THREE.CanvasTexture(gc), BANDS = 8, COL = [0xffd9a0, 0xffbf5e, 0xffe6c2, 0xffd08a], G = [];
  const NS = 120, TURNS = 7.5, bulb = new THREE.SphereGeometry(.045, 10, 8), wire = [];
  for (let i = 0; i < NS; i++){ const u = i / (NS - 1), uu = 1 - Math.pow(1 - u, 1.3), y = Y0 + .12 + (Y1 - Y0 - .5) * uu, rr = prof(y) * .9 + .07, an = u * TURNS * Math.PI * 2;
    const band = Math.min(BANDS - 1, Math.floor(uu * BANDS)), qq = i % 2, k = band * 2 + qq;
    if (!G[k]){ const c = new THREE.Color(COL[(band + qq * 2) % 4]);
      G[k] = { band, q: qq, m: new THREE.MeshStandardMaterial({ color: 0x2a2620, emissive: c, emissiveIntensity: 0, roughness: .4 }),
               s: new THREE.SpriteMaterial({ map: gtex, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }) }; }
    const pp = new THREE.Vector3(Math.cos(an) * rr, y - Math.sin(u * NS * Math.PI) * 0, Math.sin(an) * rr); wire.push(pp);
    const b = new THREE.Mesh(bulb, G[k].m); b.position.copy(pp); tree.add(b);
    const sp = new THREE.Sprite(G[k].s); sp.scale.setScalar(.6); sp.position.copy(pp); tree.add(sp); }
  tree.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(new THREE.CatmullRomCurve3(wire).getPoints(NS * 6)), new THREE.LineBasicMaterial({ color: 0x0c1410, transparent: true, opacity: .28 })));
  const GG = G.filter(Boolean);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: gtex, color: 0xffd27a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); glow.scale.setScalar(2.5); glow.position.copy(star.position); tree.add(glow);

  // secuencias: fijas, alternadas, subiendo y titilando; pasan de una a otra de a poco
  const SEQ = [ () => 1, (g, t) => .5 + .5 * Math.sin(t * 2.1 + g.q * Math.PI), (g, t) => { const v = Math.sin(t * 1.9 - g.band * .8); return v > 0 ? v * v : 0; }, (g, t) => .5 + .5 * Math.sin(t * 2.7 + (g.band * 2 + g.q) * 1.7) ], DUR = 7, FADE = 1.2;
  let T0 = performance.now();
  function pose(t){ tree.scale.setScalar(Math.max(.0001, back(cl(t / 1.1))));
    const tl = t - 1.0, n = Math.max(0, Math.floor(tl / DUR)), k = cl((tl - n * DUR) / FADE);
    GG.forEach(g => { const on = cl((tl - g.band * .16) / .5); let v = SEQ[n % SEQ.length](g, tl); if (k < 1 && n > 0) v = SEQ[(n - 1) % SEQ.length](g, tl) * (1 - k) + v * k;
      v = on * (.08 + .92 * v); g.m.emissiveIntensity = v * 3.4; g.s.opacity = v * .9; });
    const on = cl((tl - 1.6) / .9); glow.material.opacity = on * (.8 + .15 * Math.sin(t * 1.2)); star.material.emissiveIntensity = .25 + on * .9; star.rotation.y = -ang;
    ORN.forEach(o => { o.s.material.rotation = Math.sin(t * o.f + o.ph) * .07; }); }

  let ang = -.35, vel = 0, drag = false, lx = 0, vis = true, raf = 0, last = 0;
  cv.addEventListener('pointerdown', ev => { drag = true; lx = ev.clientX; cv.setPointerCapture(ev.pointerId); cv.classList.add('grab'); });
  cv.addEventListener('pointermove', ev => { if (!drag) return; const dx = ev.clientX - lx; lx = ev.clientX; ang += dx * .008; vel = dx * .008 * 60; });
  const up = () => { drag = false; cv.classList.remove('grab'); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  function frame(now){ raf = 0; if (!vis || document.hidden) return; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (!drag){ vel += (.24 - vel) * Math.min(1, dt * 1.6); ang += vel * dt; } pivot.rotation.y = ang; pose((now - T0) / 1000);
    r.render(scene, cam); raf = requestAnimationFrame(frame); }
  function sync(){ if (vis && !document.hidden && !raf){ last = performance.now(); raf = requestAnimationFrame(frame); } }
  new IntersectionObserver(en => { vis = en[0].isIntersecting; sync(); }).observe(box);
  document.addEventListener('visibilitychange', sync);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 150); });
  sync(); requestAnimationFrame(() => onReady && onReady());
  return { play(){ T0 = performance.now(); }, still(sec){ T0 = performance.now() - sec * 1000; } };
}
