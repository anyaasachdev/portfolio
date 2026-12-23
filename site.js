// anyaa's portfolio
// larger text, copy email, quick answers, photo viewer, and the two 3d models, which load only when asked

const html = document.documentElement;
const ROOT = window.ROOT || '';
const calm = () => html.dataset.text === 'large' || matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- larger text ---------- */
const big = document.getElementById('bigText');
function setText(v) {
  html.dataset.text = v;
  if (big) { big.setAttribute('aria-pressed', String(v === 'large')); }
}
if (big) {
  setText(html.dataset.text || 'normal');
  big.addEventListener('click', () => {
    const v = html.dataset.text === 'large' ? 'normal' : 'large';
    setText(v);
    try { localStorage.setItem('text', v); } catch (e) {}
  });
}

/* ---------- contact page ---------- */
const copyBtn = document.getElementById('copyEmail');
if (copyBtn) copyBtn.addEventListener('click', async () => {
  const done = document.getElementById('copied');
  try { await navigator.clipboard.writeText(copyBtn.dataset.email); done.textContent = 'Copied.'; }
  catch (e) { done.textContent = 'Select the address above to copy it.'; }
});

/* ---------- photo viewer ---------- */
const lightbox = document.getElementById('lightbox');
if (lightbox) {
  document.querySelectorAll('.pic').forEach((p) => p.addEventListener('click', () => {
    const img = p.querySelector('img');
    const shown = document.getElementById('lightboxImg');
    shown.src = img.dataset.full || img.src;
    shown.alt = img.alt;
    document.getElementById('lightboxCap').textContent = p.dataset.cap;
    lightbox.showModal();
  }));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });
}

function fail(host) {
  const box = host.closest('.model');
  if (box) box.classList.add('failed');
}

/* ---------- shared 3d setup ---------- */
async function three() {
  const THREE = await import('three');
  const { RoomEnvironment } = await import(ROOT + 'assets/vendor/RoomEnvironment.js');
  return { THREE, RoomEnvironment };
}
function makeRenderer(THREE, host) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(r.domElement);
  return r;
}
function whenVisible(el) {
  const s = { on: true };
  new IntersectionObserver(([e]) => { s.on = e.isIntersecting; }).observe(el);
  return s;
}


let cadStarted = false;
async function startCad() {
  const host = document.getElementById('cad3d');
  if (!host || cadStarted) return;
  cadStarted = true;
  let THREE, RoomEnvironment, renderer, OrbitControls, STLLoader;
  try {
    ({ THREE, RoomEnvironment } = await three());
    ({ OrbitControls } = await import(ROOT + 'assets/vendor/OrbitControls.js'));
    ({ STLLoader } = await import(ROOT + 'assets/vendor/STLLoader.js'));
    renderer = makeRenderer(THREE, host);
  } catch (e) { console.error('3d failed', e && e.message); fail(host); return; }
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;
  const camera = new THREE.PerspectiveCamera(30, 16 / 9, 1, 3000);
  camera.position.set(60, 230, 300);
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(-120, 300, 160);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -200, right: 200, top: 200, bottom: -200, far: 800 });
  scene.add(sun, new THREE.AmbientLight(0xffffff, 0.4));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // cad is z-up in mm, the scene is y-up, so the model group turns it over
  const model = new THREE.Group();
  model.rotation.x = -Math.PI / 2;
  model.position.set(-109, 0, 60);
  scene.add(model);
  const mat = (c, r = 0.55, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const parts = [
    ['tray', mat(0x1a2896, 0.6), 0], ['shell', mat(0x2438b4, 0.5), 1], ['keys_white', mat(0xfbf8f0, 0.4), 1.6],
    ['keys_black', mat(0x26262b, 0.4), 1.6], ['knob_yellow', mat(0xf4bd2a, 0.35, 0.2), 1.6], ['knobs', mat(0xb9b9be, 0.25, 0.9), 1.6],
  ];
  const loader = new STLLoader();
  const groups = [];
  await Promise.all(parts.map(([name, m, lift]) => new Promise((ok) => {
    loader.load(`${ROOT}assets/models/synth/${name}.stl`, (geo) => {
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, m);
      mesh.castShadow = mesh.receiveShadow = true;
      const gp = new THREE.Group();
      gp.add(mesh);
      gp.userData.lift = lift;
      model.add(gp);
      groups.push(gp);
      ok();
    }, undefined, () => ok());
  })));
  // the screen and chord caps are bought parts, so they're drawn here
  const screenGroup = new THREE.Group();
  screenGroup.userData.lift = 0.5;
  const sc = document.createElement('canvas');
  sc.width = 600; sc.height = 450;
  const s = sc.getContext('2d');
  s.fillStyle = '#0f1838'; s.fillRect(0, 0, 600, 450);
  s.fillStyle = '#f4bd2a'; s.font = '800 60px Archivo, sans-serif'; s.textAlign = 'center'; s.fillText('C maj', 300, 250);
  s.fillStyle = 'rgba(255,255,255,.6)'; s.font = '500 22px Archivo, sans-serif'; s.fillText('hold maj, press C', 300, 300);
  const st = new THREE.CanvasTexture(sc);
  st.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(58.5, 44.2), new THREE.MeshBasicMaterial({ map: st, toneMapped: false }));
  screen.position.set(53.4 + 34.6, 64 + 25, 26.4);
  screenGroup.add(screen);
  const chordCols = [0x2b4fd8, 0xe0475e, 0xf4bd2a, 0x3d9b6b, 0x6f7a8a, 0xe0475e];
  [[14, 100], [31, 100], [14, 83], [31, 83], [14, 66], [31, 66]].forEach(([x, y], i) => {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(11.6, 11.6, 4.6), mat(chordCols[i], 0.45));
    cap.position.set(x, y, 26.4 + 2.3);
    cap.castShadow = true;
    screenGroup.add(cap);
  });
  model.add(screenGroup);
  groups.push(screenGroup);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 10, 0);
  Object.assign(controls, { enableDamping: true, enablePan: false, minDistance: 180, maxDistance: 600, maxPolarAngle: 1.45 });
  controls.enableZoom = false;
  controls.autoRotate = !calm();
  controls.autoRotateSpeed = 0.8;
  controls.addEventListener('start', () => { controls.autoRotate = false; });

  let explode = 0, explodeTarget = 0;
  const btn = document.getElementById('explode');
  btn.addEventListener('click', () => {
    explodeTarget = explodeTarget ? 0 : 1;
    btn.setAttribute('aria-pressed', String(!!explodeTarget));
    btn.textContent = explodeTarget ? 'Put it back' : 'Explode it';
  });

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host);
  resize();
  const vis = whenVisible(host);
  renderer.setAnimationLoop(() => {
    if (!vis.on || document.hidden || html.dataset.view !== '3d') return;
    explode += (explodeTarget - explode) * (calm() ? 1 : 0.08);
    groups.forEach((gp) => { gp.position.z = gp.userData.lift * 45 * explode; });
    controls.update();
    renderer.render(scene, camera);
  });
}

/* ---------- mars trash ejector demo ---------- */
// a simplified model matched to our demo video: a blue printed case, the drive box with its LED strip,
// OLED and red crank on the left, the loading chamber with a hinged lid on the right, and a servo hatch on the far end
let ejStarted = false;
async function startEjector() {
  const host = document.getElementById('eject3d');
  if (!host || ejStarted) return;
  ejStarted = true;
  let THREE, RoomEnvironment, renderer, OrbitControls, RoundedBoxGeometry;
  try {
    ({ THREE, RoomEnvironment } = await three());
    ({ OrbitControls } = await import(ROOT + 'assets/vendor/OrbitControls.js'));
    ({ RoundedBoxGeometry } = await import(ROOT + 'assets/vendor/RoundedBoxGeometry.js'));
    renderer = makeRenderer(THREE, host);
  } catch (e) { console.error('3d failed', e && e.message); fail(host); return; }
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(30, 2, 0.1, 200);
  camera.position.set(-4.4, 7.2, 11.6);
  const sun = new THREE.DirectionalLight(0xffffff, 2.1);
  sun.position.set(-5, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 10, bottom: -10 });
  scene.add(sun, new THREE.AmbientLight(0xffffff, 0.35));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const blue = new THREE.MeshStandardMaterial({ color: 0x2f86e6, roughness: 0.55 });
  const blueLight = new THREE.MeshStandardMaterial({ color: 0x3b93ee, roughness: 0.55 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x3b93ee, roughness: 0.5, transparent: true, opacity: 0.32, depthWrite: false });
  const steel = new THREE.MeshStandardMaterial({ color: 0xc9ccd2, metalness: 1, roughness: 0.28 });
  const black = new THREE.MeshStandardMaterial({ color: 0x1b1d24, roughness: 0.6 });
  const edge = new THREE.LineBasicMaterial({ color: 0x174a8a });
  const outline = (m) => { m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 30), edge)); return m; };
  const box = (w, h, d, mat, r = 0.1) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), mat); m.castShadow = true; m.receiveShadow = true; return m; };
  const rig = new THREE.Group();
  rig.position.x = -0.6;
  scene.add(rig);

  // drive box on the left: stepper, rack and the electronics
  const drive = outline(box(6.2, 3.0, 3.2, blue));
  drive.position.set(-2.1, 1.5, 0);
  rig.add(drive);
  const nose = outline(box(1.1, 1.3, 1.4, blue, 0.06));
  nose.position.set(-5.5, 1.0, 0.7);
  rig.add(nose);
  const ledBar = box(4.6, 0.16, 0.36, blueLight, 0.04);
  ledBar.position.set(-2.1, 3.08, -1.0);
  rig.add(ledBar);
  const leds = [];
  for (let i = 0; i < 12; i++) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
    l.position.set(-4.1 + i * 0.36, 3.2, -1.0);
    rig.add(l);
    leds.push(l);
  }
  const oc = document.createElement('canvas');
  oc.width = 256; oc.height = 128;
  const o = oc.getContext('2d');
  const oledTex = new THREE.CanvasTexture(oc);
  const oledFrame = box(0.95, 0.62, 0.08, black, 0.03);
  oledFrame.position.set(0.15, 2.05, 1.62);
  rig.add(oledFrame);
  const oled = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.41), new THREE.MeshBasicMaterial({ map: oledTex, toneMapped: false }));
  oled.position.set(0.15, 2.05, 1.67);
  rig.add(oled);
  function oledSay(top, bottom) {
    o.fillStyle = '#04070f'; o.fillRect(0, 0, 256, 128);
    o.fillStyle = '#f5d54a'; o.fillRect(0, 0, 256, 34);
    o.fillStyle = '#04070f'; o.font = '700 24px Archivo, monospace'; o.textAlign = 'center'; o.fillText(top, 128, 26);
    o.fillStyle = '#7fd0ff'; o.font = '700 34px Archivo, monospace'; o.fillText(bottom, 128, 92);
    oledTex.needsUpdate = true;
  }
  const button = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 20), black);
  button.rotation.x = Math.PI / 2;
  button.position.set(-0.75, 2.0, 1.64);
  rig.add(button);
  // red crank on the drive shaft, turns while the stepper runs
  const crank = new THREE.Group();
  crank.position.set(-4.1, 0.85, 1.75);
  rig.add(crank);
  const red = new THREE.MeshStandardMaterial({ color: 0xe0302a, roughness: 0.45 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 16), steel);
  shaft.rotation.x = Math.PI / 2;
  crank.add(shaft);
  const armA = box(0.18, 0.95, 0.14, red, 0.04);
  armA.position.set(0, -0.42, 0.25);
  crank.add(armA);
  const armB = box(0.6, 0.18, 0.14, red, 0.04);
  armB.position.set(0.22, -0.82, 0.25);
  crank.add(armB);

  // loading chamber on the right, see-through so the plunger shows
  const load = outline(new THREE.Mesh(new RoundedBoxGeometry(3.8, 2.9, 3.2, 2, 0.1), glass));
  load.position.set(3.05, 1.45, 0);
  load.renderOrder = 2;
  rig.add(load);
  const frame = box(3.0, 0.12, 2.6, blue, 0.04);
  frame.position.set(3.05, 2.94, 0);
  rig.add(frame);
  // hinged lid with the steel hinge, hinged along the back edge
  const lidPivot = new THREE.Group();
  lidPivot.position.set(3.05, 3.04, -1.25);
  rig.add(lidPivot);
  const lid = outline(box(2.7, 0.16, 2.4, blue, 0.05));
  lid.position.set(0, 0, 1.2);
  lidPivot.add(lid);
  const hinge = box(1.1, 0.05, 0.9, steel, 0.02);
  hinge.position.set(0, 0.1, 0.45);
  lidPivot.add(hinge);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 10, 24), steel);
  loop.position.set(3.05, 3.4, -1.45);
  rig.add(loop);
  // limit switch at the lid's front edge
  const sw = box(0.3, 0.22, 0.2, black, 0.03);
  sw.position.set(4.6, 2.9, 1.5);
  rig.add(sw);

  // round outer hatch with a lip on the far right end, swung open by the servo
  const hatchPivot = new THREE.Group();
  hatchPivot.position.set(5.0, 1.45, -1.2);
  rig.add(hatchPivot);
  const hatch = new THREE.Group();
  hatch.position.set(0.18, 0, 1.2);
  hatchPivot.add(hatch);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.5, 48, 1, true), new THREE.MeshStandardMaterial({ color: 0x2f86e6, roughness: 0.55, side: THREE.DoubleSide }));
  ring.rotation.z = Math.PI / 2;
  ring.castShadow = true;
  hatch.add(ring);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.08, 10, 48), blue);
  lip.rotation.y = Math.PI / 2;
  lip.position.x = 0.25;
  hatch.add(lip);
  const cap = new THREE.Mesh(new THREE.CircleGeometry(1.12, 48), new THREE.MeshStandardMaterial({ color: 0x3b93ee, roughness: 0.55, side: THREE.DoubleSide }));
  cap.rotation.y = Math.PI / 2;
  cap.position.x = 0.02;
  hatch.add(cap);
  const servo = box(0.5, 0.8, 0.45, new THREE.MeshStandardMaterial({ color: 0x2a5fb8, roughness: 0.6 }), 0.04);
  servo.position.set(4.6, 0.6, 1.72);
  rig.add(servo);
  const horn = box(0.5, 0.08, 0.1, new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.5 }), 0.02);
  horn.position.set(4.6, 0.75, 1.98);
  rig.add(horn);

  // plunger on its rack, pushing left to right
  const plunger = new THREE.Group();
  rig.add(plunger);
  const head = box(0.18, 1.7, 1.9, new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.5 }), 0.04);
  plunger.add(head);
  const rack = new THREE.Mesh(new THREE.BoxGeometry(5, 0.24, 0.3), steel);
  rack.position.x = -2.5;
  plunger.add(rack);
  const PL_HOME = 1.3, PL_OUT = 5.3;
  plunger.position.set(PL_HOME, 1.2, 0);

  // the trash bag
  const trash = outline(new THREE.Mesh(new RoundedBoxGeometry(1.1, 1.1, 1.1, 2, 0.18), new THREE.MeshStandardMaterial({ color: 0xf1c24b, roughness: 0.7 })));
  trash.castShadow = true;
  rig.add(trash);
  const TRASH_IN = new THREE.Vector3(2.4, 0.6, 0), TRASH_UP = new THREE.Vector3(3.05, 4.6, 0.4);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(-0.5, 1.4, 0);
  Object.assign(controls, { enableDamping: true, enablePan: false, enableZoom: false, maxPolarAngle: 1.45 });
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 1.5 ? 50 : 30;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host);
  resize();

  // the cycle, timed like the demo
  const stepEl = document.getElementById('ejStep');
  const runBtn = document.getElementById('ejRun');
  const abortBtn = document.getElementById('ejAbort');
  const STEPS = [
    { t: 1.6, say: '1. Load the trash, then close and bolt the inner hatch. The limit switch reads closed.', top: 'READY', bottom: 'Press button', led: 0x2bd7e6 },
    { t: 1.0, say: '2. Depressurize. Ours simulates the pressure release.', top: 'DEPRESSURIZE', bottom: 'Do not open hatch', led: 0xff8a1f },
    { t: 0.9, say: '3. The servo opens the outer hatch in 560 ms.', top: 'OPEN HATCH', bottom: 'Do not open hatch', led: 0xffd21f },
    { t: 1.6, say: '4. Eject. The stepper drives the rack through the slip gear at 125:1.', top: 'EJECT TRASH', bottom: 'Do not open hatch', led: 0xff5a1f },
    { t: 1.1, say: '5. The plunger returns, the hatch closes in 610 ms, and the chamber repressurizes.', top: 'REPRESSURIZE', bottom: 'Do not open hatch', led: 0x7ec8ff },
    { t: 0.8, say: '6. Cycle complete. Safe to open.', top: 'CYCLE COMPLETE', bottom: 'Safe to open', led: 0x3ad16b },
  ];
  let state = 'idle', step = -1, stepT = 0, flying = null, abortT = 0;
  const ease = (x) => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  const pose = { lid: 0, hatch: 0, pl: PL_HOME };
  let ledMode = 'idle', ledColor = 0x2f6bff;
  oledSay('SYSTEM READY', 'Load trash');
  trash.position.copy(TRASH_UP);
  trash.visible = false;
  function say(text) { stepEl.textContent = text; }
  runBtn.addEventListener('click', () => {
    state = 'run'; step = 0; stepT = 0; flying = null;
    pose.lid = 0; pose.hatch = 0; pose.pl = PL_HOME;
    trash.visible = true; trash.position.copy(TRASH_UP); trash.rotation.set(0, 0, 0);
    ledMode = 'solid'; ledColor = STEPS[0].led;
    say(STEPS[0].say); oledSay(STEPS[0].top, STEPS[0].bottom);
    runBtn.disabled = true; abortBtn.disabled = true;
    runBtn.textContent = 'Run a cycle';
  });
  abortBtn.addEventListener('click', () => {
    if (state !== 'run') return;
    state = 'abort'; abortT = 0;
    ledMode = 'alarm';
    oledSay('ABORTED', 'Reset by hand');
    say('Aborted. The inner hatch opened mid-cycle, so the servo and the stepper both stopped at once.');
    abortBtn.disabled = true;
    runBtn.disabled = false;
    runBtn.textContent = 'Reset and run again';
  });

  const vis = whenVisible(host);
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!vis.on || document.hidden || html.dataset.view !== '3d') return;
    const t = clock.elapsedTime;
    if (state === 'run') {
      stepT += dt / (calm() ? 0.25 : 1);
      const k = Math.min(stepT / STEPS[step].t, 1), e = ease(k);
      if (step === 0) { if (k <= 0.6) pose.lid = k < 0.2 ? ease(k / 0.2) : 1; if (k > 0.2 && k <= 0.6) trash.position.lerpVectors(TRASH_UP, TRASH_IN, ease((k - 0.2) / 0.4)); }
      if (step === 0 && k > 0.6) pose.lid = 1 - ease((k - 0.6) / 0.4);
      if (step === 2) pose.hatch = e;
      if (step === 3) {
        pose.pl = PL_HOME + (PL_OUT - PL_HOME) * e;
        crank.rotation.z -= dt * 9;
        const front = pose.pl + 0.65;
        if (!flying && trash.position.x < front) trash.position.x = front;
        if (!flying && trash.position.x > 5.6) flying = { v: new THREE.Vector3(3.2, 2.0, 0) };
      }
      if (step === 4) { pose.pl = PL_OUT + (PL_HOME - PL_OUT) * e; pose.hatch = 1 - e; crank.rotation.z += dt * 9; }
      if (k >= 1) {
        step++; stepT = 0;
        if (step >= STEPS.length) { state = 'idle'; runBtn.disabled = false; runBtn.textContent = 'Run it again'; abortBtn.disabled = true; say('Done. The bag is outside and the airlock is sealed again.'); ledColor = 0x3ad16b; }
        else { say(STEPS[step].say); oledSay(STEPS[step].top, STEPS[step].bottom); ledColor = STEPS[step].led; abortBtn.disabled = step < 1 || step > 4; }
      }
    }
    if (state === 'abort') { abortT += dt; if (pose.lid < 0.5) pose.lid = Math.min(0.5, pose.lid + dt * 1.5); }
    if (flying) {
      flying.v.y -= 9.8 * dt * 0.6;
      trash.position.addScaledVector(flying.v, dt);
      trash.rotation.z -= dt * 3;
      if (trash.position.y < 0.55) { trash.position.y = 0.55; flying.v.set(flying.v.x * 0.5, 0, 0); if (Math.abs(flying.v.x) < 0.2) flying = null; }
    }
    // the LED strip follows the team's colors: blue waiting, a phase color while running, flashing red on abort
    leds.forEach((l) => {
      if (ledMode === 'idle') l.material.color.setHex(0x2f6bff);
      else if (ledMode === 'solid') l.material.color.setHex(ledColor);
      else l.material.color.setHex(Math.floor(t * 4) % 2 ? 0xff2a1a : 0x401010);
    });
    lidPivot.rotation.x = -pose.lid * 1.75;
    hatchPivot.rotation.y = pose.hatch * 1.7;
    horn.rotation.z = pose.hatch * 1.4;
    plunger.position.x = pose.pl;
    controls.update();
    renderer.render(scene, camera);
  });
}

/* ---------- open a model only when someone asks for it ---------- */
document.querySelectorAll('[data-model]').forEach((b) => b.addEventListener('click', () => {
  const box = document.getElementById(b.getAttribute('aria-controls'));
  box.hidden = false;
  b.hidden = true;
  if (b.dataset.model === 'cad') startCad();
  if (b.dataset.model === 'eject') startEjector();
}));
