/* Arbolito 3D de Navidad (modelo de Tiago): gira despacio y las luces se prenden y apagan por secuencias. */
import * as THREE from './three.min.js';
import { GLTFLoader } from './GLTFLoader.js';
import { MeshoptDecoder } from './meshopt.js';
import { RoomEnvironment } from './RoomEnvironment.js';

export function start(box, onReady){
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const cv = r.domElement; cv.className = 'nv3-cv'; box.appendChild(cv);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .5; pm.dispose();
  const key = new THREE.DirectionalLight(0xfff1dc, 1.7); key.position.set(-5, 9, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fa8ff, 1.5); rim.position.set(6, 4, -7); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(26, 1, .1, 100);
  const pivot = new THREE.Group(); scene.add(pivot);
  let w = 0, h = 0;
  function size(){ w = box.clientWidth; h = box.clientHeight; if (!w || !h) return; r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); r.setSize(w, h, false); cam.aspect = w / h;
    const vf = cam.fov * Math.PI / 180, need = Math.max(6.5 / 2 / Math.tan(vf / 2), 5 / 2 / Math.tan(vf / 2) / cam.aspect); cam.position.set(0, 3.25, need * 1.04); cam.lookAt(0, 2.78, 0); cam.updateProjectionMatrix(); }
  size();

  const ease = t => 1 - Math.pow(1 - t, 3), back = t => { const c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }, cl = t => t < 0 ? 0 : t > 1 ? 1 : t;
  const BANDS = 8, COL = [0xffd9a0, 0xffb84d, 0xffe4bd, 0xff5a45];
  let root = null, star = null, glow = null, G = [], T0 = 0, ready = false;
  // textura del resplandor
  const gc = document.createElement('canvas'); gc.width = gc.height = 96; { const x = gc.getContext('2d'), gr = x.createRadialGradient(48, 48, 0, 48, 48, 48);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.22, 'rgba(255,255,255,.55)'); gr.addColorStop(.55, 'rgba(255,255,255,.14)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 96, 96); }
  const gtex = new THREE.CanvasTexture(gc);

  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(new URL('./pino.glb', import.meta.url).href, g => {
    root = g.scene; pivot.add(root);
    root.traverse(o => { if (o.isMesh && !o.geometry.attributes.normal){ o.material.flatShading = true; o.material.needsUpdate = true; } });
    const arbol = root.getObjectByName('Arbol') || root, lights = [];
    arbol.children.forEach(o => { if (/^Luz/.test(o.name)) lights.push(o); else if (/^Estrella/.test(o.name)) star = o; });
    // las lucecitas se reparten en franjas por altura y en dos tandas, para poder prenderlas y apagarlas por grupos
    lights.sort((a, b) => a.position.y - b.position.y);
    lights.forEach((o, i) => { const band = Math.min(BANDS - 1, Math.floor(i * BANDS / lights.length)), q = i % 2, k = band * 2 + q;
      if (!G[k]){ const c = new THREE.Color(COL[(band + q * 2) % 4]);
        G[k] = { band, q, m: new THREE.MeshStandardMaterial({ color: 0x2a2620, emissive: c, emissiveIntensity: 0, roughness: .4 }),
                 s: new THREE.SpriteMaterial({ map: gtex, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }) }; }
      o.traverse(m => { if (m.isMesh) m.material = G[k].m; });
      const sp = new THREE.Sprite(G[k].s); sp.scale.setScalar(.55); sp.position.copy(o.position); arbol.add(sp); });
    // guirnalda en espiral alrededor del árbol
    const pino = arbol.getObjectByName('Pino'), bb = new THREE.Box3().setFromObject(pino || arbol), inv = new THREE.Matrix4().copy(arbol.matrixWorld).invert();
    arbol.updateWorldMatrix(true, false); inv.copy(arbol.matrixWorld).invert();
    const y0 = bb.min.y + (bb.max.y - bb.min.y) * .07, y1 = bb.max.y - (bb.max.y - bb.min.y) * .06, R = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2;
    const NS = 96, TURNS = 6.5, bulb = new THREE.SphereGeometry(.05, 10, 8);
    for (let i = 0; i < NS; i++){ const u = i / (NS - 1), uu = 1 - Math.pow(1 - u, 1.35), y = y0 + (y1 - y0) * uu, rr = R * (1 - (y - bb.min.y) / (bb.max.y - bb.min.y)) * .93 + .06, an = u * TURNS * Math.PI * 2;
      const band = Math.min(BANDS - 1, Math.floor(uu * BANDS)), q = i % 2, k = band * 2 + q;
      if (!G[k]){ const c = new THREE.Color(COL[(band + q * 2) % 4]);
        G[k] = { band, q, m: new THREE.MeshStandardMaterial({ color: 0x2a2620, emissive: c, emissiveIntensity: 0, roughness: .4 }),
                 s: new THREE.SpriteMaterial({ map: gtex, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }) }; }
      const p = new THREE.Vector3(Math.cos(an) * rr, y, Math.sin(an) * rr).applyMatrix4(inv);
      const b = new THREE.Mesh(bulb, G[k].m); b.position.copy(p); arbol.add(b);
      const sp = new THREE.Sprite(G[k].s); sp.scale.setScalar(.62); sp.position.copy(p); arbol.add(sp); }
    G = G.filter(Boolean);
    if (star){ glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: gtex, color: 0xffd27a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
      glow.scale.setScalar(2.4); glow.position.copy(star.position); arbol.add(glow); }
    ready = true; play(); onReady && onReady();
  });

  function play(){ T0 = performance.now(); }
  // secuencias de luces: fijas, alternadas, subiendo y titilando; pasan de una a otra de a poco
  const SEQ = [
    () => 1,
    (g, t) => .5 + .5 * Math.sin(t * 2.1 + g.q * Math.PI),
    (g, t) => { const v = Math.sin(t * 1.9 - g.band * .8); return v > 0 ? v * v : 0; },
    (g, t) => .5 + .5 * Math.sin(t * 2.7 + (g.band * 2 + g.q) * 1.7)
  ], DUR = 7, FADE = 1.2;
  function pose(t){
    root.scale.setScalar(Math.max(.0001, back(cl(t / 1.1))));
    const tl = t - 1.0, n = Math.max(0, Math.floor(tl / DUR)), k = cl((tl - n * DUR) / FADE);
    G.forEach(g => { const on = cl((tl - g.band * .16) / .5);
      let v = SEQ[n % SEQ.length](g, tl); if (k < 1 && n > 0) v = SEQ[(n - 1) % SEQ.length](g, tl) * (1 - k) + v * k;
      v = on * (.08 + .92 * v); g.m.emissiveIntensity = v * 3.2; g.s.opacity = v * .85; });
    if (glow){ const on = cl((tl - 1.6) / .9); glow.material.opacity = on * (.75 + .15 * Math.sin(t * 1.2)); }
  }

  // giro lento; se puede arrastrar para girarlo
  let ang = -.35, vel = 0, drag = false, lx = 0, vis = true, raf = 0, last = 0;
  cv.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; cv.setPointerCapture(e.pointerId); cv.classList.add('grab'); });
  cv.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - lx; lx = e.clientX; ang += dx * .008; vel = dx * .008 * 60; });
  const up = () => { drag = false; cv.classList.remove('grab'); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  function frame(now){ raf = 0; if (!vis || document.hidden) return; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (ready){ const t = (now - T0) / 1000; pose(t); if (!drag){ vel += (.24 - vel) * Math.min(1, dt * 1.6); ang += vel * dt; } pivot.rotation.y = ang; }
    r.render(scene, cam); raf = requestAnimationFrame(frame); }
  function sync(){ if (vis && !document.hidden && !raf){ last = performance.now(); raf = requestAnimationFrame(frame); } }
  new IntersectionObserver(e => { vis = e[0].isIntersecting; sync(); }).observe(box);
  document.addEventListener('visibilitychange', sync);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 150); });
  sync();
  return { play, still(sec){ T0 = performance.now() - sec * 1000; } };
}
