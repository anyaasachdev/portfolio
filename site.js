// anyaa's portfolio
// accessible view, ask me something, copy email, photo viewer, and the two 3d models, which load only when asked

const html = document.documentElement;
const ROOT = window.ROOT || '';
const calm = () => html.dataset.view === 'a11y' || matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- accessible view: bigger text, plain photos, underlined links, no motion ---------- */
const a11yBtns = document.querySelectorAll('[data-a11y-toggle]');
function setView(v) {
  if (v === 'a11y') html.dataset.view = 'a11y'; else delete html.dataset.view;
  a11yBtns.forEach(b => { b.setAttribute('aria-pressed', String(v === 'a11y')); b.textContent = v === 'a11y' ? 'Standard view' : 'Accessible view'; });
}
setView(html.dataset.view === 'a11y' ? 'a11y' : 'normal');
a11yBtns.forEach(b => b.addEventListener('click', () => {
  const v = html.dataset.view === 'a11y' ? 'normal' : 'a11y';
  setView(v);
  try { localStorage.setItem('view', v); } catch (e) {}
}));

/* ---------- ask me something: answers i wrote myself, matched to your question ---------- */
const chat = document.getElementById('chat');
const chatLog = document.getElementById('chatLog');
const chatInput = document.getElementById('chatInput');
const chatOpen = document.getElementById('chatOpen');
const topicsEl = document.getElementById('chatTopics');
const A = {
  team: ['What would you bring to a team?', `i’ll own the boring parts. on our NASA team that meant every solder joint and a hatch interlock that can stop the ejector mid-push. and i can explain it afterward to people who weren’t in the room.`],
  nasa: ['What did you build for NASA?', `my senior year i led a four-person NASA HUNCH team. sophia and i built the airlock: she designed the chassis in CAD and i did all of its electronics, wiring, soldering, sensors and every line of control code. mohammad and ian built the ejector that pushes the trash out. NASA kept the prototype after our final design review in houston. <a href="${ROOT}work/mars-trash-ejector.html">the full build</a>`],
  interlock: ['How does the airlock keep the air in?', `the inner hatch has to be sealed before a cycle can start. while the chamber depressurizes and while the trash is pushed out, the code keeps checking the hatch switch and the button, and if either trips, the cycle aborts, the ejector's stepper stops and the outer hatch closes. <a href="${ROOT}work/mars-trash-ejector.html">see the cycle</a>`],
  synth: ['What’s the synth?', `a pocket chord synth i’m designing from scratch, with a two-octave keyboard and six chord buttons. hold a chord type, press one note, and the whole chord plays. it’s in progress: the case, wiring and first firmware are designed, and ordering parts comes next. <a href="${ROOT}work/synth.html">see the design here</a>`],
  synthhard: ['What’s the hardest part of the synth?', 'pins. the ESP32 screen board leaves only a handful free, so i gave up the SD card and serial printing and moved every key and knob onto two I²C chips. one interrupt wakes the ESP32 when a knob turns.'],
  signalscope: ['What’s SignalScope?', `a live map of parks on the air activations with band and solar conditions beside it. <a href="${ROOT}work/signalscope.html">more here</a>`],
  ham: ['Why ham radio?', 'i got my technician license in september 2026 and my general in october, callsign KE2JDL, and i’m part of W2SZ, RPI’s amateur radio club. SignalScope came out of wanting one place to see who’s on the air right now and which bands are actually open.'],
  study: ['What do you study?', 'i’m double-majoring in electrical engineering and computer and systems engineering at RPI, with minors in strategic communication and quantum computing. i finished my first semester with a 4.0.'],
  why: ['Why engineering and debate?', 'honestly they feel like the same skill. a circuit has to work and an argument has to hold, and i like it when both survive someone poking at them.'],
  newspaper: ['Why does this look like a newspaper?', 'i’m the composing editor of The Polytechnic, RPI’s student paper, so i design the print paper. 8 issues so far. this site is laid out like one of my front pages.'],
  poly: ['What do you do at the Poly?', `i’m the composing editor, so i run design and production for the print paper. 8 issues so far. i also write <i>Burden of Proof</i>, a tech policy column about who holds power and who gets to check it. <a href="${ROOT}work/polytechnic.html">more on the poly</a>`],
  debate: ['How did you do in debate?', 'i won the NY state title in varsity LD in 2025, and in december i championed the novice lincoln-douglas at hampden-sydney’s tiger den invitational. it was my first college tournament. i was varsity captain from 2024 to 2026, coached 40+ LD and PF debaters and built our evidence prep department.'],
  odyssey: ['What did you do at OdysseyRe?', 'i was an AI engineering intern in summer 2025. i tested internal AI prototypes in SQL and Python, designed two AI tools in pseudocode, presented the plan to the CIO, and taught 100+ IT and engineering staff how transformers work.'],
  robotics: ['Have you led a team?', `i captained FRC team 3624, 60+ people, in 2025–26, after two years as its director of public relations, outreach, and entrepreneurship. i set our engineering strategy and approved every engineering decision, raised $10,000, and started women in STEMinar, which grew past 100 attendees. <a href="${ROOT}work/frc.html">the robotics page</a>`],
  next: ['What are you working on now?', 'getting the synth ready to order parts and wire its first prototype (hold a button, hear a C major chord), and laying out the next issue of the Poly.'],
  code: ['Where can I see your code?', `the whole airlock sketch is on the <a href="${ROOT}work/mars-trash-ejector.html#from-the-code">Mars trash ejector page</a>, and the rest is on <a href="https://github.com/anyaasachdev">GitHub</a>.`],
  internship: ['Are you open to internships?', `yes, for summer 2027, in hardware, embedded systems or software. email me at <a href="mailto:sachda2@rpi.edu">sachda2@rpi.edu</a>, or grab my <a href="${ROOT}assets/anyaa-sachdev-resume.pdf">résumé</a>.`],
  tools: ['What languages and tools do you know?', `C++ and Arduino, Python, JavaScript and SQL, plus ESP32, soldering and circuit work, and CAD in OpenSCAD and Onshape. i also use Claude Code, Cursor and Codex. <a href="${ROOT}skills.html">every skill and where i used it</a>`],
  school: ['Where did you go to high school?', 'half hollow hills high school east in dix hills, new york. i graduated in june 2026 as an AP Scholar with Distinction, with 11 APs.'],
  fun: ['Why the star?', 'i love stars. the one next to my name is the only decoration i let myself keep.'],
  contact: ['How do I reach you?', 'email <a href="mailto:sachda2@rpi.edu">sachda2@rpi.edu</a>, or find me on <a href="https://www.linkedin.com/in/anyaasachdev/">LinkedIn</a> and <a href="https://github.com/anyaasachdev">GitHub</a>.'],
};
const FOLLOW = {
  start: ['nasa', 'team', 'newspaper'],
  team: ['nasa', 'robotics', 'internship'], nasa: ['interlock', 'synth', 'team'], interlock: ['nasa', 'synthhard', 'code'],
  synth: ['synthhard', 'next', 'code'], synthhard: ['interlock', 'signalscope', 'team'], signalscope: ['ham', 'code', 'synth'],
  ham: ['signalscope', 'fun', 'study'], study: ['why', 'nasa', 'internship'], why: ['debate', 'poly', 'team'],
  newspaper: ['poly', 'why', 'fun'], poly: ['newspaper', 'debate', 'contact'], debate: ['why', 'poly', 'team'],
  odyssey: ['team', 'study', 'internship'], robotics: ['nasa', 'debate', 'internship'], next: ['synthhard', 'poly', 'internship'],
  code: ['signalscope', 'tools', 'contact'], tools: ['code', 'nasa', 'internship'], school: ['study', 'debate', 'robotics'], internship: ['team', 'nasa', 'contact'], fun: ['newspaper', 'ham', 'contact'], contact: ['internship', 'team', 'fun'],
};
const KEYS = [
  ['interlock', /interlock|leak|hatch|\bair\b|safe/], ['synthhard', /(hard|difficult|challeng|problem).*synth|pins/], ['newspaper', /newspaper|look like|design of|why.*(site|page)/],
  ['why', /why.*(engineer|debate)|both/], ['team', /bring|strength|why (should|would).*hire|hire you|good fit/], ['next', /working on|right now|next|current/],
  ['code', /code|github|repo/], ['tools', /language|tool|stack|tech|program|software|skill/], ['school', /high school|school|graduat|hometown|where.*from/], ['ham', /\bham\b|licen|w2sz|why radio/],
  ['nasa', /nasa|hunch|mars|trash|eject|airlock|houston/], ['synth', /synth|instrument|chord|esp32/], ['signalscope', /signal|pota|parks|map|radio/],
  ['odyssey', /odyssey|insurance|transformer|\bai\b/], ['internship', /intern|hiring|job|summer|available|looking|open to/], ['study', /study|major|degree|rpi|class|minor|gpa|grade/],
  ['poly', /poly|column|layout|composing|tabloid/], ['debate', /debate|\bld\b|lincoln|forum|nfa|champ/], ['robotics', /robot|robotics|frc|first|steminar|lead|captain|team/],
  ['contact', /contact|email|reach|linkedin|resume|résumé/], ['fun', /fun|fact|favorite|hobby|star/],
];
function line(cls, content, rich) {
  const b = document.createElement('div');
  b.className = 'msg ' + cls;
  if (rich) b.innerHTML = content; else b.textContent = content;
  chatLog.appendChild(b);
  chatLog.scrollTop = chatLog.scrollHeight;
}
const asked = new Set();
function chips(keys) {
  topicsEl.innerHTML = '';
  let pool = keys.filter((k) => !asked.has(k));
  if (pool.length < 3) pool = pool.concat(Object.keys(A).filter((k) => !asked.has(k) && !pool.includes(k))).slice(0, 3);
  pool.forEach((k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = A[k][0];
    b.addEventListener('click', () => ask(k, A[k][0]));
    topicsEl.appendChild(b);
  });
}
function ask(k, said) {
  asked.add(k);
  line('q', said);
  line('a', A[k][1], true);
  chips(FOLLOW[k] || FOLLOW.start);
}
/* typed questions: match to the closest question i wrote, so it never just says "i don't know" */
const STOP = new Set('the a an and or but of to in on for with at by is are was were be do does did you your yours i me my it its that this what how why who when where can could would should will about tell any have has had from into than then them they there just so as'.split(' '));
const words = (t) => t.toLowerCase().replace(/<[^>]+>/g, ' ').match(/[a-z0-9]+/g)?.filter((w) => w.length > 2 && !STOP.has(w)) || [];
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, x) => [x]);
  for (let y = 1; y <= b.length; y++) d[0][y] = y;
  for (let x = 1; x <= a.length; x++) for (let y = 1; y <= b.length; y++)
    d[x][y] = Math.min(d[x - 1][y] + 1, d[x][y - 1] + 1, d[x - 1][y - 1] + (a[x - 1] === b[y - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function close(a, b) {
  if (a === b) return true;
  if (a.length >= 4 && b.length >= 4 && (a.startsWith(b) || b.startsWith(a))) return true;
  if (Math.min(a.length, b.length) < 4) return false;
  return lev(a, b) <= (Math.max(a.length, b.length) >= 8 ? 2 : 1);
}
const reWords = (re) => (re ? (re.source.match(/[a-z]{3,}/g) || []) : []);
const INDEX = Object.keys(A).map((k) => { const re = (KEYS.find(([kk]) => kk === k) || [, null])[1]; return { k, q: words(A[k][0]).concat(reWords(re)), a: words(A[k][1]), re }; });
function rank(text) {
  const t = words(text), low = text.toLowerCase();
  return INDEX.map(({ k, q, a, re }) => {
    let s = re && re.test(low) ? 6 : 0;
    t.forEach((w) => { if (q.some((x) => close(w, x))) s += 3; else if (a.some((x) => close(w, x))) s += 1; });
    return { k, s };
  }).filter((r) => r.s > 0).sort((x, y) => y.s - x.s);
}
if (chat) {
  chatInput.addEventListener('input', () => {
    const v = chatInput.value.trim();
    if (v.length < 3) { chips(FOLLOW.start); return; }
    const top = rank(v).slice(0, 3).map((r) => r.k);
    if (top.length) {
      topicsEl.innerHTML = '';
      top.forEach((k) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'suggest'; b.textContent = A[k][0]; b.addEventListener('click', () => { chatInput.value = ''; ask(k, A[k][0]); }); topicsEl.appendChild(b); });
    }
  });
  document.getElementById('chatForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = chatInput.value.trim();
    if (!q) return;
    chatInput.value = '';
    const low = q.toLowerCase();
    if (/^(hi|hey|hello|yo)\b/.test(low)) { line('q', q); line('a', 'hi! ask me about my projects, robotics, debate or the Poly.', true); chips(FOLLOW.start); return; }
    const r = rank(q);
    if (r.length && r[0].s >= 3) {
      asked.add(r[0].k);
      line('q', q);
      line('a note', 'closest one i wrote: ' + A[r[0].k][0].toLowerCase());
      line('a', A[r[0].k][1], true);
      chips(FOLLOW[r[0].k] || FOLLOW.start);
      return;
    }
    line('q', q);
    const near = r.slice(0, 3).map((x) => x.k);
    line('a', 'i don’t have an answer written for that one yet. try one of these, or email me at <a href="mailto:sachda2@rpi.edu">sachda2@rpi.edu</a> and i’ll answer it myself.', true);
    chips(near.length ? near : FOLLOW.start);
  });
  let greeted = false;
  const openChat = () => {
    chat.hidden = false;
    chatOpen.setAttribute('aria-expanded', 'true');
    if (!greeted) { greeted = true; line('a note', 'answers i wrote ahead of time. pick a question or type your own.'); chips(FOLLOW.start); }
    chatInput.focus();
  };
  const closeChat = () => { chat.hidden = true; chatOpen.setAttribute('aria-expanded', 'false'); chatOpen.focus(); };
  chatOpen.addEventListener('click', () => (chat.hidden ? openChat() : closeChat()));
  document.querySelectorAll('[data-open-chat]').forEach((b) => b.addEventListener('click', openChat));
  document.getElementById('chatClose').addEventListener('click', closeChat);
  chat.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeChat(); });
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
    if (!vis.on || document.hidden) return;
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
    { t: 0.9, say: '3. The servo swings the outer hatch open.', top: 'OPEN HATCH', bottom: 'Do not open hatch', led: 0xffd21f },
    { t: 1.6, say: '4. Eject. The stepper drives the rack through the slip gear at 125:1.', top: 'EJECT TRASH', bottom: 'Do not open hatch', led: 0xff5a1f },
    { t: 1.1, say: '5. The hatch closes and the chamber repressurizes.', top: 'REPRESSURIZE', bottom: 'Do not open hatch', led: 0x7ec8ff },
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
    if (!vis.on || document.hidden) return;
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

// highlight the section you're reading in the "On this page" list
(() => {
  const links = [...document.querySelectorAll('.rail-toc a')];
  if (!links.length || !('IntersectionObserver' in window)) return;
  const byId = new Map(links.map(a => [a.dataset.jump || (a.getAttribute('href') || '#').slice(1), a]));
  const seen = new Set();
  const mark = () => {
    const ids = [...byId.keys()].filter(id => seen.has(id));
    const cur = ids[0];
    links.forEach(a => a.removeAttribute('aria-current'));
    if (cur) byId.get(cur).setAttribute('aria-current', 'true');
  };
  const io = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id));
    mark();
  }, { rootMargin: '-80px 0px -55% 0px' });
  byId.forEach((a, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
  document.querySelectorAll('.toc-m a').forEach(a => a.addEventListener('click', () => a.closest('details').removeAttribute('open')));
})();

// play the demo video only when asked, so YouTube loads nothing until then
document.querySelectorAll('.yt-lite').forEach(box => {
  const btn = box.querySelector('.yt-play');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${box.dataset.yt}?autoplay=1&rel=0`;
    f.title = 'Waste of Space prototype demo';
    f.allow = 'autoplay; encrypted-media; picture-in-picture';
    f.allowFullscreen = true;
    btn.replaceWith(f);
    f.focus();
  });
});

// same-page links scroll here directly, so they work even when the page sits inside another page
// whose own scripts catch link clicks: each same-page link loses its href and gets a data-jump instead
const jumpTo = (id) => {
  const el = id ? document.getElementById(id) : null;
  if (!el) return false;
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const top = el.getBoundingClientRect().top + window.scrollY - 16;
  const se = document.scrollingElement || document.documentElement;
  if (se.scrollHeight > window.innerHeight + 4) window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
  else el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  try { history.replaceState(null, '', '#' + id); } catch (_) {}
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
  return true;
};
document.querySelectorAll('a[href^="#"]').forEach(a => {
  const id = decodeURIComponent(a.getAttribute('href').slice(1));
  if (!id || !document.getElementById(id)) return;
  a.dataset.jump = id;
  a.removeAttribute('href');
  a.setAttribute('role', 'link');
  a.setAttribute('tabindex', '0');
});
const onJump = e => {
  const a = e.target.closest && e.target.closest('[data-jump]');
  if (!a) return;
  if (e.type === 'keydown' && e.key !== 'Enter') return;
  e.preventDefault();
  e.stopPropagation();
  const box = a.closest('details.toc-m');
  if (box) box.removeAttribute('open');
  jumpTo(a.dataset.jump);
};
window.addEventListener('click', onJump, true);
window.addEventListener('keydown', onJump, true);
if (location.hash) setTimeout(() => jumpTo(decodeURIComponent(location.hash.slice(1))), 60);
