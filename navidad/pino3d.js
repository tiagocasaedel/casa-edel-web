/* Arbolito 3D de Navidad (modelo de Tiago). Se carga solo cuando la sección está por verse. */
import * as THREE from './three.min.js';
import { GLTFLoader } from './GLTFLoader.js';
import { MeshoptDecoder } from './meshopt.js';
import { RoomEnvironment } from './RoomEnvironment.js';

export function start(box, onReady){
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const cv = r.domElement; cv.className = 'nv3-cv'; box.appendChild(cv);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .75; pm.dispose();
  const key = new THREE.DirectionalLight(0xfff1dc, 2.4); key.position.set(-5, 9, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fa8ff, 1.6); rim.position.set(6, 4, -7); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(26, 1, .1, 100);
  const pivot = new THREE.Group(); scene.add(pivot);
  let w = 0, h = 0;
  function size(){ w = box.clientWidth; h = box.clientHeight; if (!w || !h) return; r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); r.setSize(w, h, false); cam.aspect = w / h;
    const vf = cam.fov * Math.PI / 180, need = Math.max(6.5 / 2 / Math.tan(vf / 2), 5 / 2 / Math.tan(vf / 2) / cam.aspect); cam.position.set(0, 3.25, need * 1.04); cam.lookAt(0, 2.78, 0); cam.updateProjectionMatrix(); }
  size();

  const ease = t => 1 - Math.pow(1 - t, 3), back = t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }, cl = t => t < 0 ? 0 : t > 1 ? 1 : t;
  let items = [], lights = [], star = null, base = [], glow = null, mats = [], T0 = 0, tEnd = 0, ready = false;

  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(new URL('./pino.glb', import.meta.url).href, g => {
    const root = g.scene; pivot.add(root);
    root.traverse(o => { if (o.isMesh && !o.geometry.attributes.normal){ o.material.flatShading = true; o.material.needsUpdate = true; } });
    const arbol = root.getObjectByName('Arbol') || root;
    const kids = arbol.children.slice();
    kids.forEach(o => { const n = o.name;
      if (/^A\d+_/.test(n)) items.push(o); else if (/^Luz/.test(n)) lights.push(o); else if (/^Estrella/.test(n)) star = o; else base.push(o); });
    // productos: de abajo hacia arriba, llegan volando desde afuera
    items.sort((a, b) => a.position.y - b.position.y);
    items.forEach((o, i) => { const p = o.position.clone(), d = new THREE.Vector3(p.x, 0, p.z); if (d.lengthSq() < .01) d.set(1, 0, 0); d.normalize();
      o.userData = { p, q: o.quaternion.clone(), s: o.scale.clone(), from: p.clone().addScaledVector(d, 5.5).add(new THREE.Vector3(0, 2.2 + (i % 3), 0)),
        qf: o.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler((i % 2 ? 1 : -1) * 2.2, i * 1.7, (i % 3 - 1) * 1.4))), t: .75 + i * .085 }; });
    const tItems = .75 + items.length * .085 + .9;
    lights.sort((a, b) => a.position.y - b.position.y);
    // tres grupos de lucecitas para que titilen despacio y sin sincronizarse
    lights.forEach((o, i) => { const k = i % 3; o.traverse(m => { if (m.isMesh){ if (!mats[k]){ mats[k] = m.material.clone(); } m.material = mats[k]; } }); o.userData = { s: o.scale.clone(), t: tItems - .5 + i / lights.length * 1.1 }; });
    mats.forEach(m => { m.emissive = new THREE.Color(0xffe2a8); m.userData.e = 2.2; m.emissiveIntensity = 0; });
    tEnd = tItems + .7;
    if (star){ star.userData = { p: star.position.clone(), s: star.scale.clone(), t: tEnd };
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,224,150,.95)'); gr.addColorStop(.3, 'rgba(255,196,90,.4)'); gr.addColorStop(1, 'rgba(255,190,80,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
      glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
      glow.scale.setScalar(2.6); glow.position.copy(star.position); arbol.add(glow); tEnd += 1; }
    base.forEach(o => o.userData = { s: o.scale.clone() });
    ready = true; play(); onReady && onReady();
  });

  function play(){ T0 = performance.now(); vel = 0; }
  function pose(t){
    base.forEach(o => { const k = back(cl(t / .9)); o.scale.copy(o.userData.s).multiplyScalar(Math.max(.0001, k)); });
    items.forEach(o => { const u = o.userData, k = cl((t - u.t) / .85), e = ease(k); o.visible = k > 0;
      o.position.lerpVectors(u.from, u.p, e); o.position.y += Math.sin(k * Math.PI) * .5; o.quaternion.slerpQuaternions(u.qf, u.q, e); o.scale.copy(u.s).multiplyScalar(.3 + .7 * back(k)); });
    lights.forEach(o => { const k = cl((t - o.userData.t) / .35); o.visible = k > 0; o.scale.copy(o.userData.s).multiplyScalar(back(k)); });
    const on = cl((t - tEnd + 1.2) / 1.2);
    mats.forEach((m, i) => { m.emissiveIntensity = m.userData.e * (.35 + .65 * on) * (.82 + .18 * Math.sin(t * .9 + i * 2.1)); });
    if (star){ const u = star.userData, k = cl((t - u.t) / .8); star.visible = k > 0; star.scale.copy(u.s).multiplyScalar(back(k)); star.position.copy(u.p); star.position.y += (1 - ease(k)) * 1.6; star.rotation.y = (1 - ease(k)) * 6.28;
      glow.material.opacity = cl((t - u.t - .5) / .8) * (.8 + .12 * Math.sin(t * 1.3)); }
  }

  // giro lento; se puede arrastrar para girarlo
  let ang = -.35, vel = 0, drag = false, lx = 0, vis = true, raf = 0, last = 0;
  cv.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; cv.setPointerCapture(e.pointerId); cv.classList.add('grab'); });
  cv.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - lx; lx = e.clientX; ang += dx * .008; vel = dx * .008 * 60; });
  const up = () => { drag = false; cv.classList.remove('grab'); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  function frame(now){ raf = 0; if (!vis || document.hidden) return; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (ready){ const t = (now - T0) / 1000; pose(t); if (!drag){ vel += (.16 - vel) * Math.min(1, dt * 1.6); ang += vel * dt; } pivot.rotation.y = ang; }
    r.render(scene, cam); raf = requestAnimationFrame(frame); }
  function sync(){ if (vis && !document.hidden && !raf){ last = performance.now(); raf = requestAnimationFrame(frame); } }
  new IntersectionObserver(e => { vis = e[0].isIntersecting; sync(); }).observe(box);
  document.addEventListener('visibilitychange', sync);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 150); });
  sync();
  return { play, still(sec){ T0 = performance.now() - sec * 1000; } };
}
