// anyaa's portfolio
// views, the chat, the photo album, the record on the home page and the synth's cad on its page

const html = document.documentElement;
const ROOT = window.ROOT || '';
const page = document.body.dataset.page;
const calm = () => html.dataset.view === 'a11y' || matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- views ---------- */
const starters = [];
function setView(v, save) {
  html.dataset.view = v;
  document.querySelectorAll('button[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === v)));
  if (save) { try { localStorage.setItem('view', v); } catch (e) {} }
  if (v === '3d') starters.forEach((fn) => fn());
}
document.querySelectorAll('button[data-view]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view, true)));

/* ---------- chat ---------- */
const chat = document.getElementById('chat');
const chatLog = document.getElementById('chatLog');
const chatInput = document.getElementById('chatInput');
const chatOpen = document.getElementById('chatOpen');
const A = {
  nasa: ['Tell me about NASA', `i led a four-person NASA HUNCH team and owned all the electrical work on our mars trash ejector: wiring, soldering, sensors and every line of control code. NASA kept the prototype after our final design review in houston. <a href="${ROOT}work/mars-trash-ejector.html">the full story</a>`],
  synth: ['What’s the synth?', `a pocket chord synth i’m designing from scratch. hold a chord type, press one note, and the whole chord plays. <a href="${ROOT}work/synth.html">you can spin the CAD here</a>`],
  signalscope: ['What’s SignalScope?', `a live map of parks on the air activations with band and solar conditions beside it. i’m a ham (KE2JDL), so i built the thing i wanted. <a href="${ROOT}work/signalscope.html">more here</a>`],
  study: ['What do you study?', 'electrical, computer and systems engineering at RPI, class of 2030. it’s a dual major, electrical engineering plus computer and systems engineering, with minors in strategic communication and quantum computing. i finished my first semester with a 4.0.'],
  poly: ['The Poly?', 'i’m the composing editor at The Polytechnic, RPI’s student paper, so i lay out the pages. 8 tabloids so far. i also write a column called <i>Burden of Proof</i>.'],
  debate: ['Debate?', 'i won the NY state title in varsity LD in 2025, and in december i won the novice NFA-LD division at the hampden-sydney invitational, my first college tournament.'],
  odyssey: ['OdysseyRe?', 'i was an AI engineering intern in summer 2025. i evaluated internal AI prototypes with SQL and Python, pseudocoded two internal tools, and taught 100+ engineers how transformers work.'],
  robotics: ['Robotics?', 'i captained FRC team 3624 (60+ people), raised $10,000 in grants and sponsorship, and founded women in STEMinar, which grew past 100 attendees.'],
  internship: ['Internships?', 'yes! i’m looking for a summer 2027 engineering internship in hardware, embedded or software. email me at <a href="mailto:sachda2@rpi.edu">sachda2@rpi.edu</a>.'],
  fun: ['Fun facts', 'matcha, the color blue, page layout, records, and stars. mostly stars.'],
  contact: ['How do I reach you?', 'email <a href="mailto:sachda2@rpi.edu">sachda2@rpi.edu</a>, or find me on <a href="https://www.linkedin.com/in/anyaasachdev/">LinkedIn</a> and <a href="https://github.com/anyaasachdev">GitHub</a>.'],
};
const LABELS = { nasa: 'NASA', synth: 'the synth', debate: 'debate', poly: 'the Poly', internship: 'internships', study: 'what i study', odyssey: 'OdysseyRe', signalscope: 'SignalScope', robotics: 'robotics', fun: 'fun facts', contact: 'contact' };
const KEYS = [
  ['nasa', /nasa|hunch|mars|trash|eject|airlock|houston/], ['synth', /synth|instrument|chord|esp32/], ['signalscope', /signal|pota|parks|map|radio|ham/],
  ['odyssey', /odyssey|insurance|transformer|\bai\b/], ['internship', /intern|hire|hiring|job|summer|available|looking/], ['study', /study|major|degree|rpi|class|minor|gpa|grade/],
  ['poly', /poly|newspaper|column|layout|composing|tabloid/], ['debate', /debate|\bld\b|lincoln|forum|nfa|champ/], ['robotics', /robot|frc|first|steminar/],
  ['contact', /contact|email|reach|linkedin|github|resume|résumé/], ['fun', /fun|fact|like|favorite|hobby|star|record/],
];
function bubble(cls, content, rich) {
  const b = document.createElement('div');
  b.className = 'bubble ' + cls;
  if (rich) b.innerHTML = content; else b.textContent = content;
  chatLog.appendChild(b);
  chatLog.scrollTop = chatLog.scrollHeight;
  return b;
}
function answer(htmlText) {
  const t = bubble('in typing', '• • •');
  setTimeout(() => { t.remove(); bubble('in', htmlText, true); }, calm() ? 0 : 500);
}
Object.keys(LABELS).forEach((k) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = LABELS[k];
  b.addEventListener('click', () => { bubble('out', A[k][0]); answer(A[k][1]); });
  document.getElementById('chatTopics').appendChild(b);
});
document.getElementById('chatForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const q = chatInput.value.trim();
  if (!q) return;
  chatInput.value = '';
  bubble('out', q);
  const low = q.toLowerCase();
  const hit = KEYS.find(([, re]) => re.test(low));
  if (hit) answer(A[hit[0]][1]);
  else if (/^(hi|hey|hello|yo)\b/.test(low)) answer('hi!! ask me about my projects, debate or the Poly, or tap a topic below.');
  else answer('i haven’t written an answer for that one yet. try a topic below, or email me at <a href="mailto:sachda2@rpi.edu">sachda2@rpi.edu</a>.');
});
let greeted = false;
function openChat() {
  chat.hidden = false;
  chatOpen.setAttribute('aria-expanded', 'true');
  if (!greeted) { greeted = true; bubble('in', 'hi! you found the chat :)'); bubble('in', 'ask me anything about my work, or tap a topic below.'); }
  chatInput.focus();
}
function closeChat() { chat.hidden = true; chatOpen.setAttribute('aria-expanded', 'false'); chatOpen.focus(); }
chatOpen.addEventListener('click', () => (chat.hidden ? openChat() : closeChat()));
document.getElementById('chatClose').addEventListener('click', closeChat);
chat.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeChat(); });

/* ---------- photo album ---------- */
const lightbox = document.getElementById('lightbox');
if (lightbox) {
  document.querySelectorAll('.pic').forEach((p) => p.addEventListener('click', () => {
    const img = p.querySelector('img');
    const big = document.getElementById('lightboxImg');
    big.src = img.src;
    big.alt = img.alt;
    document.getElementById('lightboxCap').textContent = p.dataset.cap;
    lightbox.showModal();
  }));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });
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

/* ---------- the record ---------- */
const STAR = [[-0.014, 0.985], [0.592, 0.431], [1.249, 0.837], [1.859, 0.448], [2.555, 0.819], [3.066, 0.373], [3.816, 0.939], [4.26, 0.498], [5.11, 0.931], [5.654, 0.382]];
let recordStarted = false;
async function startRecord() {
  const host = document.getElementById('record3d');
  if (!host || recordStarted) return;
  recordStarted = true;
  let THREE, RoomEnvironment, renderer;
  try { ({ THREE, RoomEnvironment } = await three()); renderer = makeRenderer(THREE, host); }
  catch (e) { console.error('3d failed', e && e.message); setView('flat', false); return; }

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 100);
  scene.environmentIntensity = 0.55;
  camera.position.set(0.5, 11.5, 6.2);
  camera.lookAt(0.5, 0, 0.15);
  const sun = new THREE.DirectionalLight(0xfff4e0, 2.2);
  sun.position.set(-4, 9, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  scene.add(sun, new THREE.AmbientLight(0xffffff, 0.35));

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.14 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0.14;
  ground.receiveShadow = true;
  scene.add(ground);

  const platter = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.75, 0.16, 96), new THREE.MeshStandardMaterial({ color: 0x9a968d, metalness: 0.8, roughness: 0.35 }));
  platter.position.set(-0.2, 0.23, 0);
  platter.castShadow = true;
  platter.receiveShadow = true;
  scene.add(platter);

  // the vinyl: grooves drawn on a canvas, cobalt and a little see-through like a colored pressing
  const gc = document.createElement('canvas');
  gc.width = gc.height = 1024;
  const g = gc.getContext('2d');
  g.fillStyle = '#1a2896';
  g.fillRect(0, 0, 1024, 1024);
  for (let r = 180; r < 508; r += 3) {
    g.strokeStyle = `rgba(${r % 9 ? '18,28,110' : '120,140,240'},${r % 9 ? 0.35 : 0.25})`;
    g.lineWidth = 1.2;
    g.beginPath(); g.arc(512, 512, r, 0, Math.PI * 2); g.stroke();
  }
  [260, 330, 410].forEach((r) => { g.strokeStyle = 'rgba(10,16,70,.55)'; g.lineWidth = 5; g.beginPath(); g.arc(512, 512, r, 0, Math.PI * 2); g.stroke(); });
  const grooves = new THREE.CanvasTexture(gc);
  grooves.colorSpace = THREE.SRGBColorSpace;
  grooves.anisotropy = 8;
  const record = new THREE.Group();
  record.position.set(-0.2, 0.33, 0);
  scene.add(record);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.05, 128), [
    new THREE.MeshPhysicalMaterial({ color: 0x16238a, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.35 }),
    new THREE.MeshPhysicalMaterial({ map: grooves, color: 0xb8c0ff, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
    new THREE.MeshPhysicalMaterial({ color: 0x1b2a9c }),
  ]);
  disc.castShadow = true;
  record.add(disc);

  // label
  const lc = document.createElement('canvas');
  lc.width = lc.height = 512;
  const l = lc.getContext('2d');
  l.fillStyle = '#f2eadb'; l.beginPath(); l.arc(256, 256, 256, 0, Math.PI * 2); l.fill();
  l.strokeStyle = '#1b2a9c'; l.lineWidth = 4; l.beginPath(); l.arc(256, 256, 230, 0, Math.PI * 2); l.stroke();
  l.fillStyle = '#1b2a9c'; l.textAlign = 'center';
  l.font = '700 70px Caveat, cursive'; l.fillText('anyaa sachdev', 256, 185);
  l.font = '600 30px "DM Sans", sans-serif'; l.fillText('SIDE A  ·  RPI ’30', 256, 340);
  l.font = 'italic 52px "Instrument Serif", serif'; l.fillText('things i made', 256, 395);
  l.fillStyle = '#f4bd2a'; l.strokeStyle = '#1c1f33'; l.lineWidth = 4;
  l.beginPath(); STAR.forEach(([a, r], i) => { const x = 256 + Math.sin(a) * r * 46, y = 256 - Math.cos(a) * r * 46 + 2; i ? l.lineTo(x, y) : l.moveTo(x, y); }); l.closePath(); l.fill(); l.stroke();
  l.fillStyle = '#1c1f33'; l.beginPath(); l.arc(256, 256, 9, 0, Math.PI * 2); l.fill();
  const labelTex = new THREE.CanvasTexture(lc);
  labelTex.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Mesh(new THREE.CircleGeometry(0.92, 64), new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.8 }));
  label.rotation.x = -Math.PI / 2;
  label.position.y = 0.028;
  record.add(label);
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 16), new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 1, roughness: 0.2 }));
  spindle.position.set(-0.2, 0.4, 0);
  scene.add(spindle);

  // tonearm, pivots from the back right corner
  const chrome = new THREE.MeshStandardMaterial({ color: 0xdedede, metalness: 1, roughness: 0.18 });
  const armPivot = new THREE.Group();
  armPivot.position.set(3.3, 0.62, -2.1);
  scene.add(armPivot);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.35, 48), chrome);
  base.position.y = -0.2;
  base.castShadow = true;
  armPivot.add(base);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.2, 20), chrome);
  tube.rotation.x = Math.PI / 2;
  tube.position.set(0, 0.05, 2.1);
  tube.castShadow = true;
  armPivot.add(tube);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.6), new THREE.MeshStandardMaterial({ color: 0xf2eadb, roughness: 0.5 }));
  head.position.set(0, -0.02, 4.35);
  head.castShadow = true;
  armPivot.add(head);
  const weight = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 32), new THREE.MeshStandardMaterial({ color: 0x2b2b30, roughness: 0.4 }));
  weight.rotation.x = Math.PI / 2;
  weight.position.set(0, 0.05, -0.55);
  armPivot.add(weight);
  const REST = -0.12, PLAY = -0.5;
  armPivot.rotation.y = REST;

  // chrome stars around it, like the stickers
  const shape = new THREE.Shape();
  STAR.forEach(([a, r], i) => { const x = Math.sin(a) * r, y = Math.cos(a) * r; i ? shape.lineTo(x, y) : shape.moveTo(x, y); });
  const starGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 5 });
  starGeo.center();
  const stars = [];
  const spots = [[-3.1, 1.2, -0.3, 0.4, 0x9aa0aa], [-2.9, 0.9, 2.1, 0.3, 0xf4bd2a], [3.5, 1.1, 1.5, 0.38, 0x9aa0aa], [1.4, 1.5, -2.8, 0.28, 0xf4bd2a]];
  spots.forEach(([x, y, z, s, c], i) => {
    const m = new THREE.Mesh(starGeo, new THREE.MeshStandardMaterial({ color: c, metalness: 1, roughness: c === 0xf4bd2a ? 0.3 : 0.08 }));
    m.position.set(x, y, z);
    m.scale.setScalar(s);
    m.rotation.set(-1.1 + i * 0.3, i, 0.4 * i);
    m.castShadow = true;
    m.userData = { y, i };
    scene.add(m);
    stars.push(m);
  });

  // spin and drag
  let speed = (33.3 / 60) * Math.PI * 1.2, target = speed, dragging = false, lastX = 0, lastT = 0, armTarget = PLAY;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; lastT = performance.now(); el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const now = performance.now();
    const dx = e.clientX - lastX;
    const dt = Math.max(now - lastT, 1) / 1000;
    record.rotation.y -= dx * 0.012;
    speed = -dx * 0.012 / dt * -1;
    lastX = e.clientX; lastT = now;
  });
  const up = () => { dragging = false; };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);

  // the tracklist moves the arm
  document.querySelectorAll('.tracklist a').forEach((a) => {
    const i = Number(a.dataset.track);
    const angle = PLAY - 0.07 * (i + 1);
    a.addEventListener('mouseenter', () => { armTarget = angle; });
    a.addEventListener('focus', () => { armTarget = angle; });
    a.addEventListener('mouseleave', () => { armTarget = PLAY; });
    a.addEventListener('click', (e) => {
      if (calm() || html.dataset.view !== '3d') return;
      e.preventDefault();
      armTarget = angle - 0.05;
      target = speed * 3;
      setTimeout(() => { location.href = a.href; }, 420);
    });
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
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!vis.on || document.hidden || html.dataset.view !== '3d') return;
    const t = clock.elapsedTime;
    if (!dragging) {
      if (!calm()) speed += (target - speed) * 0.04;
      else speed = 0;
      record.rotation.y -= speed * dt;
    }
    armPivot.rotation.y += ((calm() ? PLAY : armTarget) - armPivot.rotation.y) * 0.08;
    if (!calm()) stars.forEach((s) => { s.position.y = s.userData.y + Math.sin(t * 0.8 + s.userData.i) * 0.12; s.rotation.z += dt * 0.25; });
    renderer.render(scene, camera);
  });
}

/* ---------- the synth cad ---------- */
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
  } catch (e) { console.error('3d failed', e && e.message); setView('flat', false); return; }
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
  s.fillStyle = '#f4bd2a'; s.font = '700 64px Caveat, cursive'; s.textAlign = 'center'; s.fillText('C maj', 300, 250);
  s.fillStyle = 'rgba(255,255,255,.6)'; s.font = '500 22px "DM Sans", sans-serif'; s.fillText('hold maj, press C', 300, 300);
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

if (page === 'home') starters.push(startRecord);
if (document.getElementById('cad3d')) starters.push(startCad);
setView(html.dataset.view || '3d', false);
