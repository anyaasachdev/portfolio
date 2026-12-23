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
  team: ['What would you bring to a team?', `i can take something from a wiring diagram to working code, then explain it clearly to people who weren’t in the room. on our NASA team i owned the electrical system and all of the code, and at OdysseyRe i taught 100+ engineers how transformers work.`],
  nasa: ['What did you build for NASA?', `i led a four-person NASA HUNCH team and owned all the electrical work on our mars trash ejector: wiring, soldering, sensors and every line of control code. NASA kept the prototype after our final design review in houston. <a href="${ROOT}work/mars-trash-ejector.html">the full story</a>`],
  interlock: ['How does the airlock keep the air in?', `the inner hatch has to be sealed before anything moves. a limit switch on it is checked every 10 ms, and if someone opens it mid-cycle, every motor stops until a person resets it by hand. <a href="${ROOT}work/mars-trash-ejector.html#eject3d">try it in 3D</a>`],
  synth: ['What’s the synth?', `a pocket chord synth i’m designing from scratch. hold a chord type, press one note, and the whole chord plays. <a href="${ROOT}work/synth.html">you can spin the CAD here</a>`],
  synthhard: ['What’s the hardest part of the synth?', 'pins. the ESP32 screen board leaves only a handful free, so i gave up the SD card and serial printing and moved every key and knob onto two I²C chips. one interrupt wakes the ESP32 when a knob turns.'],
  signalscope: ['What’s SignalScope?', `a live map of parks on the air activations with band and solar conditions beside it. <a href="${ROOT}work/signalscope.html">more here</a>`],
  ham: ['Why ham radio?', 'i hold a general class license, KE2JDL, and i’m part of W2SZ, RPI’s amateur radio club. SignalScope came out of wanting one place to see who’s activating a park right now and which bands are actually open.'],
  study: ['What do you study?', 'electrical, computer and systems engineering at RPI, class of 2030. it’s a dual major, electrical engineering plus computer and systems engineering, with minors in strategic communication and quantum computing. i finished my first semester with a 4.0.'],
  why: ['Why engineering and debate?', 'i like building things and then explaining clearly why they matter. engineering is the first half. debate taught me the second.'],
  newspaper: ['Why does this look like a newspaper?', 'i’m the composing editor of The Polytechnic, RPI’s student paper, so laying out pages is what i do every week. 8 tabloids so far. this site is my front page.'],
  poly: ['What do you do at the Poly?', 'i’m the composing editor, so i lay out the pages, 8 tabloids so far. i also write <i>Burden of Proof</i>, a philosophy and policy column about who holds power and who gets to check it.'],
  debate: ['How did you do in debate?', 'i won the NY state title in varsity LD in 2025, and in december i won the novice NFA-LD division at the hampden-sydney invitational, my first college tournament. i also coached 40+ debaters as captain.'],
  odyssey: ['What did you do at OdysseyRe?', 'i was an AI engineering intern in summer 2025. i evaluated internal AI prototypes with SQL and Python, pseudocoded two internal tools, and taught 100+ engineers how transformers work.'],
  robotics: ['Have you led a team?', 'i captained FRC team 3624 (60+ people), raised $10,000 in grants and sponsorship, and founded women in STEMinar, which grew past 100 attendees. i also led our four-person NASA HUNCH team.'],
  next: ['What are you working on now?', 'wiring the first prototype of the synth (hold maj, press C, hear a C major chord) and laying out the next issue of the Poly.'],
  code: ['Where can I see your code?', 'on <a href="https://github.com/anyaasachdev">GitHub</a>. SignalScope is the newest thing there.'],
  internship: ['Are you open to internships?', 'yes, for summer 2027, in hardware, embedded systems or software. email me at <a href="mailto:sachda2@rpi.edu">sachda2@rpi.edu</a>, or grab my <a href="' + ROOT + 'assets/anyaa-sachdev-resume.pdf">résumé</a>.'],
  fun: ['Why all the stars?', 'stars are my thing. there’s one on the record label, and a few more hidden around the site.'],
  contact: ['How do I reach you?', 'email <a href="mailto:sachda2@rpi.edu">sachda2@rpi.edu</a>, or find me on <a href="https://www.linkedin.com/in/anyaasachdev/">LinkedIn</a> and <a href="https://github.com/anyaasachdev">GitHub</a>.'],
};
const FOLLOW = {
  start: ['team', 'interlock', 'newspaper'],
  team: ['nasa', 'robotics', 'internship'],
  nasa: ['interlock', 'synth', 'team'],
  interlock: ['nasa', 'synthhard', 'code'],
  synth: ['synthhard', 'next', 'code'],
  synthhard: ['interlock', 'signalscope', 'team'],
  signalscope: ['ham', 'code', 'synth'],
  ham: ['signalscope', 'fun', 'study'],
  study: ['why', 'nasa', 'internship'],
  why: ['debate', 'poly', 'team'],
  newspaper: ['poly', 'why', 'fun'],
  poly: ['newspaper', 'debate', 'contact'],
  debate: ['why', 'poly', 'team'],
  odyssey: ['team', 'study', 'internship'],
  robotics: ['nasa', 'debate', 'internship'],
  next: ['synthhard', 'poly', 'internship'],
  code: ['signalscope', 'synth', 'contact'],
  internship: ['team', 'nasa', 'contact'],
  fun: ['newspaper', 'ham', 'contact'],
  contact: ['internship', 'team', 'fun'],
};
const ALL = Object.keys(A);
const KEYS = [
  ['interlock', /interlock|leak|hatch|\bair\b|safe/], ['synthhard', /(hard|difficult|challeng|problem).*synth|pins/], ['newspaper', /newspaper|look like|design of|why.*(site|page)/],
  ['why', /why.*(engineer|debate)|both/], ['team', /bring|strength|why (should|would).*hire|hire you|good fit/], ['next', /working on|right now|next|current/],
  ['code', /code|github|repo/], ['ham', /\bham\b|licen|w2sz|why radio/],
  ['nasa', /nasa|hunch|mars|trash|eject|airlock|houston/], ['synth', /synth|instrument|chord|esp32/], ['signalscope', /signal|pota|parks|map|radio/],
  ['odyssey', /odyssey|insurance|transformer|\bai\b/], ['internship', /intern|hiring|job|summer|available|looking|open to/], ['study', /study|major|degree|rpi|class|minor|gpa|grade/],
  ['poly', /poly|column|layout|composing|tabloid/], ['debate', /debate|\bld\b|lincoln|forum|nfa|champ/], ['robotics', /robot|frc|first|steminar|lead|captain|team/],
  ['contact', /contact|email|reach|linkedin|resume|résumé/], ['fun', /fun|fact|like|favorite|hobby|star|record/],
];
const topicsEl = document.getElementById('chatTopics');
function bubble(cls, content, rich) {
  const b = document.createElement('div');
  b.className = 'bubble ' + cls;
  if (rich) b.innerHTML = content; else b.textContent = content;
  chatLog.appendChild(b);
  chatLog.scrollTop = chatLog.scrollHeight;
  return b;
}
function chips(keys, label) {
  topicsEl.innerHTML = '';
  const p = document.createElement('p');
  p.textContent = label;
  topicsEl.appendChild(p);
  keys.forEach((k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = A[k][0];
    b.addEventListener('click', () => ask(k, A[k][0]));
    topicsEl.appendChild(b);
  });
  if (keys.length < ALL.length) {
    const m = document.createElement('button');
    m.type = 'button';
    m.className = 'more';
    m.textContent = 'Every question';
    m.addEventListener('click', () => chips(ALL, 'Every question so far'));
    topicsEl.appendChild(m);
  }
}
function answer(htmlText, next) {
  const t = bubble('in typing', '• • •');
  setTimeout(() => { t.remove(); bubble('in', htmlText, true); chips(next, 'Readers also asked'); }, calm() ? 0 : 450);
}
function ask(k, said) {
  bubble('out', said);
  answer(A[k][1], FOLLOW[k] || FOLLOW.start);
}
document.getElementById('chatForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const q = chatInput.value.trim();
  if (!q) return;
  chatInput.value = '';
  const low = q.toLowerCase();
  const hit = KEYS.find(([, re]) => re.test(low));
  if (hit) { ask(hit[0], q); return; }
  bubble('out', q);
  if (/^(hi|hey|hello|yo)\b/.test(low)) answer('hi!! ask me about my projects, debate or the Poly.', FOLLOW.start);
  else answer('i haven’t written an answer for that one yet. try one of these, or email me at <a href="mailto:sachda2@rpi.edu">sachda2@rpi.edu</a> and i’ll answer it myself.', FOLLOW.start);
});
let greeted = false;
function openChat() {
  chat.hidden = false;
  chatOpen.setAttribute('aria-expanded', 'true');
  if (!greeted) { greeted = true; bubble('in note', 'type a question about my work and i’ll answer it, or start with one readers often ask.'); chips(FOLLOW.start, 'Readers often ask'); }
  chatInput.focus();
}
function closeChat() { chat.hidden = true; chatOpen.setAttribute('aria-expanded', 'false'); chatOpen.focus(); }
chatOpen.addEventListener('click', () => (chat.hidden ? openChat() : closeChat()));
document.getElementById('chatClose').addEventListener('click', closeChat);
chat.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeChat(); });

/* ---------- contact page ---------- */
const copyBtn = document.getElementById('copyEmail');
if (copyBtn) copyBtn.addEventListener('click', async () => {
  const done = document.getElementById('copied');
  try { await navigator.clipboard.writeText(copyBtn.dataset.email); done.textContent = 'Copied.'; }
  catch (e) { done.textContent = 'Select the address above to copy it.'; }
});
document.querySelectorAll('[data-open-chat]').forEach((b) => b.addEventListener('click', () => openChat()));

/* ---------- front page editions: a different lead story each visit ---------- */
const editions = [...document.querySelectorAll('.edition')];
if (editions.length) {
  const heads = [...document.querySelectorAll('.hl')];
  let ed = 0;
  try { ed = (Number(localStorage.getItem('edition')) || 0) % editions.length; localStorage.setItem('edition', String((ed + 1) % editions.length)); } catch (e) {}
  const showEd = (n) => {
    ed = (n + editions.length) % editions.length;
    editions.forEach((el, i) => { el.hidden = i !== ed; });
    const key = editions[ed].dataset.ed;
    let shown = 0;
    heads.forEach((h) => { const on = h.dataset.ed !== key && shown < 3; h.hidden = !on; if (on) shown++; });
    document.getElementById('edNo').textContent = String(ed + 1);
  };
  showEd(ed);
  document.getElementById('edNext').addEventListener('click', () => showEd(ed + 1));
}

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

/* ---------- now playing, shared by the 3d record and the flat one ---------- */
const trackLinks = [...document.querySelectorAll('.tracklist a')];
const tracks = trackLinks.map((a) => ({ no: a.querySelector('.no').textContent, title: a.querySelector('.t').textContent, href: a.getAttribute('href'), line: a.dataset.line, art: a.dataset.art || '', color: a.dataset.color || 'sage', spec: a.dataset.spec || '', el: a }));
const sideOf = (i) => (tracks[i] && tracks[i].no[0] === 'B' ? 1 : 0);
const posInSide = (i) => tracks.slice(0, i).filter((t) => t.no[0] === tracks[i].no[0]).length;
const trackHooks = [];
let cur = 0, soundOn = false, audio = null;
// one chord per track, a nod to the synth: C, F, A minor, G
const CHORDS = [[261.63, 329.63, 392.0, 523.25], [174.61, 349.23, 440.0, 523.25], [220.0, 261.63, 329.63, 440.0], [196.0, 246.94, 293.66, 392.0], [146.83, 293.66, 349.23, 440.0], [164.81, 329.63, 392.0, 493.88], [220.0, 277.18, 329.63, 440.0]];
function chord(i) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audio.currentTime + 0.02;
    const out = audio.createGain();
    out.gain.value = 0.11;
    const lp = audio.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1900;
    lp.connect(out); out.connect(audio.destination);
    CHORDS[i % CHORDS.length].forEach((f, k) => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      const t = t0 + k * 0.045;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(1, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
      o.connect(g); g.connect(lp);
      o.start(t); o.stop(t + 1.5);
    });
  } catch (e) {}
}
function setTrack(i, user) {
  if (!tracks.length) return;
  cur = (i + tracks.length) % tracks.length;
  const t = tracks[cur];
  const no = document.getElementById('npNo'), title = document.getElementById('npTitle'), line = document.getElementById('npLine');
  if (no) no.textContent = t.no;
  if (title) { title.textContent = t.title; title.setAttribute('href', t.href); }
  if (line) line.textContent = t.line;
  const spec = document.getElementById('npSpec'), open = document.getElementById('npOpen'), art = document.getElementById('npArt'), img = document.getElementById('npImg'), doodle = document.getElementById('npDoodle');
  if (spec) spec.textContent = t.spec;
  if (open) open.setAttribute('href', t.href);
  if (art) {
    art.setAttribute('href', t.href);
    art.className = 'np-art ' + t.color;
    if (t.art) { img.src = ROOT + t.art; img.hidden = false; doodle.hidden = true; img.classList.toggle('cut', t.art.includes('cutout')); }
    else { img.hidden = true; doodle.hidden = false; }
  }
  trackLinks.forEach((a, k) => a.classList.toggle('on', k === cur));
  trackHooks.forEach((f) => f(cur, user));
  if (user && soundOn) chord(cur);
}
if (tracks.length) {
  document.getElementById('npPrev').addEventListener('click', () => setTrack(cur - 1, true));
  document.getElementById('npNext').addEventListener('click', () => setTrack(cur + 1, true));
  const snd = document.getElementById('npSound');
  snd.addEventListener('click', () => { soundOn = !soundOn; snd.setAttribute('aria-pressed', String(soundOn)); snd.textContent = soundOn ? 'Sound on' : 'Sound'; if (soundOn) chord(cur); });
  trackLinks.forEach((a, k) => {
    a.addEventListener('mouseenter', () => setTrack(k, false));
    a.addEventListener('focus', () => setTrack(k, false));
  });
  // the flat record turns a quarter per track and the arm walks inward
  const vf = document.getElementById('vinylFlat'), af = document.getElementById('armFlat');
  trackHooks.push((i) => { if (vf) { vf.style.transform = `rotate(${i * 90}deg)`; vf.classList.toggle('side-b', sideOf(i) === 1); } if (af) af.style.setProperty('--arm', `${22 + posInSide(i) * 4}deg`); });
  setTrack(0, false);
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
  try { await Promise.all([document.fonts.load('58px UnifrakturMaguntia'), document.fonts.load('italic 40px Newsreader'), document.fonts.load('600 24px Archivo')]); } catch (e) {}

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;
  const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 100);
  camera.position.set(0.5, 11.5, 6.2);
  camera.lookAt(0.5, 0, 0.15);
  const sun = new THREE.DirectionalLight(0xfff4e0, 2.2);
  sun.position.set(-4, 9, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  scene.add(sun, new THREE.AmbientLight(0xffffff, 0.4));

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.14 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0.14;
  ground.receiveShadow = true;
  scene.add(ground);

  const platter = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.75, 0.16, 96), new THREE.MeshStandardMaterial({ color: 0xb9b9b6, metalness: 0.85, roughness: 0.3 }));
  platter.position.set(-0.2, 0.23, 0);
  platter.castShadow = true;
  platter.receiveShadow = true;
  scene.add(platter);

  // a pale blue colored pressing, with a quiet gap between each track
  const gc = document.createElement('canvas');
  gc.width = gc.height = 1024;
  const g = gc.getContext('2d');
  g.fillStyle = '#9fc3d6';
  g.fillRect(0, 0, 1024, 1024);
  const GAPS = [432, 356, 280];
  for (let r = 196; r < 506; r += 2.5) {
    if (GAPS.some((x) => Math.abs(r - x) < 7)) continue;
    g.strokeStyle = (Math.round(r) % 7) ? 'rgba(60,98,124,.22)' : 'rgba(255,255,255,.28)';
    g.lineWidth = 1;
    g.beginPath(); g.arc(512, 512, r, 0, Math.PI * 2); g.stroke();
  }
  GAPS.forEach((r) => { g.strokeStyle = 'rgba(200,226,238,.9)'; g.lineWidth = 10; g.beginPath(); g.arc(512, 512, r, 0, Math.PI * 2); g.stroke(); });
  const grooves = new THREE.CanvasTexture(gc);
  grooves.colorSpace = THREE.SRGBColorSpace;
  grooves.anisotropy = 8;
  const record = new THREE.Group();
  record.position.set(-0.2, 0.33, 0);
  scene.add(record);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.05, 128), [
    new THREE.MeshPhysicalMaterial({ color: 0x86b0c6, roughness: 0.3, clearcoat: 0.8, transparent: true, opacity: 0.92 }),
    new THREE.MeshPhysicalMaterial({ map: grooves, roughness: 0.32, clearcoat: 0.9, clearcoatRoughness: 0.2, transparent: true, opacity: 0.93 }),
    new THREE.MeshPhysicalMaterial({ map: grooves, roughness: 0.32, clearcoat: 0.9, transparent: true, opacity: 0.93 }),
  ]);
  disc.castShadow = true;
  record.add(disc);

  // label
  const lc = document.createElement('canvas');
  lc.width = lc.height = 512;
  const l = lc.getContext('2d');
  l.fillStyle = '#f1ebdf'; l.beginPath(); l.arc(256, 256, 256, 0, Math.PI * 2); l.fill();
  l.strokeStyle = '#1f37c7'; l.lineWidth = 4; l.beginPath(); l.arc(256, 256, 232, 0, Math.PI * 2); l.stroke();
  l.fillStyle = '#1f37c7'; l.textAlign = 'center';
  l.font = '58px UnifrakturMaguntia, serif'; l.fillText('Anyaa Sachdev', 256, 180);
  l.font = '600 22px Archivo, sans-serif'; l.fillText('SIDE A  ·  VOL. 1, NO. 3', 256, 338);
  l.font = 'italic 40px Newsreader, serif'; l.fillText('things i made', 256, 388);
  l.fillStyle = '#f4bd2a'; l.strokeStyle = '#17181f'; l.lineWidth = 4;
  l.beginPath(); STAR.forEach(([a, r], i) => { const x = 256 + Math.sin(a) * r * 46, y = 256 - Math.cos(a) * r * 46 + 2; i ? l.lineTo(x, y) : l.moveTo(x, y); }); l.closePath(); l.fill(); l.stroke();
  l.fillStyle = '#17181f'; l.beginPath(); l.arc(256, 256, 9, 0, Math.PI * 2); l.fill();
  const labelTex = new THREE.CanvasTexture(lc);
  labelTex.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Mesh(new THREE.CircleGeometry(0.92, 64), new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.8 }));
  label.rotation.x = -Math.PI / 2;
  label.position.y = 0.028;
  record.add(label);
  // side b label, on the underside
  const lc2 = document.createElement('canvas');
  lc2.width = lc2.height = 512;
  const l2 = lc2.getContext('2d');
  l2.fillStyle = '#f08ba8'; l2.beginPath(); l2.arc(256, 256, 256, 0, Math.PI * 2); l2.fill();
  l2.strokeStyle = '#17181f'; l2.lineWidth = 4; l2.beginPath(); l2.arc(256, 256, 232, 0, Math.PI * 2); l2.stroke();
  l2.fillStyle = '#17181f'; l2.textAlign = 'center';
  l2.font = '58px UnifrakturMaguntia, serif'; l2.fillText('Anyaa Sachdev', 256, 180);
  l2.font = '600 22px Archivo, sans-serif'; l2.fillText('SIDE B  ·  THINGS I LED', 256, 338);
  l2.font = 'italic 40px Newsreader, serif'; l2.fillText('the people part', 256, 388);
  l2.beginPath(); l2.arc(256, 256, 9, 0, Math.PI * 2); l2.fill();
  const label2Tex = new THREE.CanvasTexture(lc2);
  label2Tex.colorSpace = THREE.SRGBColorSpace;
  const label2 = new THREE.Mesh(new THREE.CircleGeometry(0.92, 64), new THREE.MeshStandardMaterial({ map: label2Tex, roughness: 0.8 }));
  label2.rotation.x = Math.PI / 2;
  label2.position.y = -0.028;
  record.add(label2);
  let flipTarget = 0;
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 16), new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 1, roughness: 0.2 }));
  spindle.position.set(-0.2, 0.4, 0);
  scene.add(spindle);

  // tonearm, pivots from the back right corner
  const chrome = new THREE.MeshStandardMaterial({ color: 0xdedede, metalness: 1, roughness: 0.16 });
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
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.6), new THREE.MeshStandardMaterial({ color: 0x2b2b30, roughness: 0.5 }));
  head.position.set(0, -0.02, 4.35);
  head.castShadow = true;
  armPivot.add(head);
  const weight = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 32), new THREE.MeshStandardMaterial({ color: 0x2b2b30, roughness: 0.4 }));
  weight.rotation.x = Math.PI / 2;
  weight.position.set(0, 0.05, -0.55);
  armPivot.add(weight);
  const armFor = (i) => -0.47 - 0.085 * i;
  let armTarget = armFor(posInSide(cur)), armLift = 0;
  armPivot.rotation.y = -0.12;

  // puffy chrome stars, like the ones you sent
  const shape = new THREE.Shape();
  STAR.forEach(([a, r], i) => { const x = Math.sin(a) * r, y = Math.cos(a) * r; i ? shape.lineTo(x, y) : shape.moveTo(x, y); });
  const starGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.24, bevelSegments: 8, curveSegments: 4 });
  starGeo.center();
  starGeo.computeVertexNormals();
  const stars = [];
  const spots = [[-3.15, 1.2, -0.4, 0.42, 0xb8bcc4], [-2.9, 0.9, 2.15, 0.3, 0xf4bd2a], [3.55, 1.1, 1.5, 0.4, 0xb8bcc4], [1.5, 1.5, -2.8, 0.28, 0xf4bd2a]];
  spots.forEach(([x, y, z, s, c], i) => {
    const m = new THREE.Mesh(starGeo, new THREE.MeshStandardMaterial({ color: c, metalness: 1, roughness: c === 0xf4bd2a ? 0.28 : 0.06 }));
    m.position.set(x, y, z);
    m.scale.setScalar(s);
    m.rotation.set(-1.1 + i * 0.3, i, 0.4 * i);
    m.castShadow = true;
    m.userData = { y, i };
    scene.add(m);
    stars.push(m);
  });

  // when the track changes the needle lifts, moves to that track's groove and drops
  trackHooks.push((i) => { armTarget = armFor(posInSide(i)); armLift = 1; flipTarget = sideOf(i) * Math.PI; });

  // spinning it changes tracks: every quarter turn you drag moves one track
  const STEP = 1.75;
  let speed = (33.3 / 60) * Math.PI * 1.2, base0 = speed, dragging = false, lastX = 0, lastT = 0, acc = 0;
  const hint = document.getElementById('dragHint');
  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; lastT = performance.now(); el.setPointerCapture(e.pointerId); if (hint) hint.classList.add('gone'); });
  el.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const now = performance.now();
    const dx = e.clientX - lastX;
    const dt = Math.max(now - lastT, 1) / 1000;
    const d = dx * 0.014;
    record.rotation.y -= d;
    speed = d / dt;
    acc += d;
    while (acc >= STEP) { acc -= STEP; setTrack(cur + 1, true); }
    while (acc <= -STEP) { acc += STEP; setTrack(cur - 1, true); }
    lastX = e.clientX; lastT = now;
  });
  const up = () => { dragging = false; };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);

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
      speed += ((calm() ? 0 : base0) - speed) * 0.05;
      record.rotation.y -= speed * dt;
    }
    record.rotation.x += (flipTarget - record.rotation.x) * (calm() ? 1 : 0.08);
    record.position.y = 0.33 + Math.sin(Math.min(Math.abs(flipTarget - record.rotation.x), Math.PI) ) * 0.9;
    armPivot.rotation.y += (armTarget - armPivot.rotation.y) * 0.1;
    armLift += ((Math.abs(armTarget - armPivot.rotation.y) > 0.01 ? 1 : 0) - armLift) * 0.15;
    armPivot.rotation.x = -armLift * 0.06;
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
  } catch (e) { console.error('3d failed', e && e.message); setView('flat', false); return; }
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

if (document.getElementById('record3d')) starters.push(startRecord);
if (document.getElementById('eject3d')) starters.push(startEjector);
if (document.getElementById('cad3d')) starters.push(startCad);
setView(html.dataset.view || '3d', false);
