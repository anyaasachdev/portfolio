// anyaa's portfolio
// a blueprint of my pocket synth, george who lives on its screen, and a chat that answers the basics

const html = document.documentElement;

// case layout in mm, the same numbers as the synth's gen_case.py
const CASE = { W: 218, D: 120, H: 28 };
const SCREEN = { x: 53.4, y: 64, w: 69.2, h: 50 };
const WHITE_NOTES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const BLACK_NOTES = [['C#', 0], ['D#', 1], ['F#', 3], ['G#', 4], ['A#', 5]];
const KEY_W = 25, KEY_D = 20, KEY_PITCH = 28, WHITE_Y = 20, BLACK_Y = 44;
const CHORDS = [
  { name: 'maj', steps: [0, 4, 7], color: '#ffd23f' },
  { name: 'min', steps: [0, 3, 7], color: '#ff7a5f' },
  { name: 'sus', steps: [0, 5, 7], color: '#7fd1ff' },
  { name: 'dim', steps: [0, 3, 6], color: '#8be3a8' },
  { name: '7', steps: [0, 4, 7, 10], color: '#c9b6ff' },
  { name: 'add9', steps: [0, 4, 7, 14], color: '#ff9fc8' },
];
const KNOBS = [[161, 97], [201, 97], [161, 73], [201, 73]];
const SEMITONE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const KEYBOARD = { a: 'C', w: 'C#', s: 'D', e: 'D#', d: 'E', f: 'F', t: 'F#', g: 'G', y: 'G#', h: 'A', u: 'A#', j: 'B' };

function keyLayout() {
  const mid = CASE.W / 2;
  const keys = WHITE_NOTES.map((n, i) => ({ note: n, black: false, x: mid + (i - 3) * KEY_PITCH, y: WHITE_Y }));
  BLACK_NOTES.forEach(([n, after]) => keys.push({ note: n, black: true, x: mid + (after - 3 + 0.5) * KEY_PITCH, y: BLACK_Y }));
  return keys;
}
function chordLayout() {
  return CHORDS.map((c, i) => ({ ...c, x: 14 + (i % 2) * 17, y: 66 + (2 - Math.floor(i / 2)) * 17 }));
}

// every section that a key opens says so in its own data-key, so the copy only lives in the html
const sections = {};
document.querySelectorAll('[data-key]').forEach((el) => {
  sections[el.dataset.key] = { id: el.id, head: el.dataset.head, kicker: el.dataset.kicker };
});

function flash(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('flash');
  void el.offsetWidth;
  el.classList.add('flash');
}
window.addEventListener('hashchange', () => flash(location.hash.slice(1)));

/* ---------- sound ---------- */
let audio = null;
let soundOn = true;
try { soundOn = localStorage.getItem('sound') !== 'off'; } catch (e) {}
const soundBtn = document.getElementById('sound');
function paintSound() {
  soundBtn.setAttribute('aria-pressed', String(soundOn));
  soundBtn.textContent = soundOn ? 'Sound on' : 'Sound off';
}
paintSound();
soundBtn.addEventListener('click', () => {
  soundOn = !soundOn;
  try { localStorage.setItem('sound', soundOn ? 'on' : 'off'); } catch (e) {}
  paintSound();
});
function play(semis) {
  if (!soundOn || html.dataset.edition === 'a11y') return;
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  const now = audio.currentTime;
  const out = audio.createGain();
  out.gain.value = 0.15 / Math.sqrt(semis.length);
  out.connect(audio.destination);
  semis.forEach((s) => {
    const osc = audio.createOscillator();
    const env = audio.createGain();
    osc.type = 'triangle';
    osc.frequency.value = 261.63 * Math.pow(2, s / 12);
    env.gain.setValueAtTime(0, now);
    env.gain.linearRampToValueAtTime(1, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
    osc.connect(env).connect(out);
    osc.start(now);
    osc.stop(now + 1.2);
  });
}

/* ---------- the synth screen, where george lives ---------- */
const screenState = { awake: false, tag: 'GEORGE', title: 'press a key to open a section', kicker: 'hi, i’m george', bounce: 0 };
const skyStars = Array.from({ length: 40 }, (_, i) => ({ x: (i * 97) % 552, y: 50 + ((i * 61 + (i % 7) * 13) % 340), r: (i % 3) + 1 }));

function wrap(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  words.forEach((w) => {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  });
  if (line) lines.push(line);
  return lines;
}
function starPath(ctx, cx, cy, r, tilt) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + tilt + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r * (0.85 + ((i * 7) % 3) * 0.08);
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath();
}

function drawScreen(ctx) {
  const W = 552, H = 400;
  ctx.fillStyle = '#0f1838';
  ctx.fillRect(0, 0, W, H);
  skyStars.forEach((s, i) => {
    if (s.r === 3) { ctx.fillStyle = '#ffd23f'; starPath(ctx, s.x, s.y, 6, i * 0.3); ctx.fill(); }
    else { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(s.x, s.y, s.r, s.r); }
  });
  ctx.fillStyle = '#ffd23f';
  ctx.font = '500 17px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('ANYAA OS', 22, 34);
  ctx.textAlign = 'right';
  ctx.fillText(screenState.tag, W - 22, 34);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,210,63,.45)';
  ctx.fillRect(22, 46, W - 44, 2);

  // george
  const bob = screenState.bounce > 0 ? Math.sin(screenState.bounce) * 8 : 0;
  const mx = 128, my = 236 + bob;
  const fur = '#8a5a3c', face = '#e7bf98', dark = '#2a1a10';
  const disc = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
  const oval = (x, y, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };
  disc(mx - 74, my - 6, 30, fur); disc(mx + 74, my - 6, 30, fur);
  disc(mx - 74, my - 6, 16, face); disc(mx + 74, my - 6, 16, face);
  disc(mx, my, 76, fur);
  oval(mx - 24, my - 14, 30, 34, face); oval(mx + 24, my - 14, 30, 34, face); oval(mx, my + 28, 50, 36, face);
  ctx.strokeStyle = dark; ctx.lineWidth = 5; ctx.lineCap = 'round';
  if (screenState.awake) {
    disc(mx - 24, my - 14, 13, '#fff'); disc(mx + 24, my - 14, 13, '#fff');
    disc(mx - 21, my - 11, 7, dark); disc(mx + 27, my - 11, 7, dark);
    ctx.beginPath(); ctx.arc(mx, my + 26, 24, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(mx - 24, my - 16, 11, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(mx + 24, my - 16, 11, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(mx, my + 34, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.font = '700 26px "Caveat", cursive';
    ctx.fillText('z', mx + 70, my - 70);
    ctx.font = '700 36px "Caveat", cursive';
    ctx.fillText('z', mx + 90, my - 100);
  }
  disc(mx - 9, my + 12, 4, dark); disc(mx + 9, my + 12, 4, dark);

  const tx = 240, tw = W - tx - 22;
  ctx.fillStyle = '#ff9a80';
  ctx.font = '500 17px "IBM Plex Mono", monospace';
  ctx.fillText(screenState.kicker.toUpperCase(), tx, 112);
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 30px "IBM Plex Sans", sans-serif';
  wrap(ctx, screenState.title, tw).slice(0, 6).forEach((l, i) => ctx.fillText(l, tx, 156 + i * 38));
}

const screenListeners = [];
function refreshScreen() { screenListeners.forEach((fn) => fn()); }
function bounce() { screenState.bounce = 0.01; }

/* ---------- pressing things ---------- */
const nowLink = document.getElementById('now');
let lastRoot = 'C';
function pressNote(note) {
  lastRoot = note;
  play([SEMITONE[note]]);
  const s = sections[note];
  screenState.awake = true;
  screenState.tag = 'KEY ' + note;
  if (s) {
    screenState.title = s.head;
    screenState.kicker = s.kicker;
    nowLink.href = '#' + s.id;
    nowLink.textContent = `Go to: ${s.head} ↓`;
  }
  bounce();
  refreshScreen();
}
let starBurst = null;
function pressChord(i) {
  const c = CHORDS[i];
  play(c.steps.map((st) => SEMITONE[lastRoot] + st));
  screenState.awake = true;
  screenState.tag = lastRoot + ' ' + c.name;
  bounce();
  refreshScreen();
  if (starBurst) starBurst(c.color);
}

/* ---------- flat drawing ---------- */
const flatScreen = document.getElementById('flatScreen');
const flatCtx = flatScreen.getContext('2d');
screenListeners.push(() => drawScreen(flatCtx));
const flatButtons = {};
const pct = (v, of) => (v / of) * 100 + '%';
keyLayout().forEach((k) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = k.black ? 'black' : 'white';
  Object.assign(b.style, {
    left: pct(k.x - KEY_W / 2, CASE.W), width: pct(KEY_W, CASE.W),
    top: pct(CASE.D - k.y - KEY_D / 2, CASE.D), height: pct(KEY_D, CASE.D),
  });
  b.textContent = k.note;
  const s = sections[k.note];
  b.setAttribute('aria-label', s ? `${k.note}, ${s.head}` : k.note);
  b.addEventListener('click', () => pressNote(k.note));
  document.getElementById('flatKeys').appendChild(b);
  flatButtons[k.note] = b;
});
chordLayout().forEach((c, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'chord';
  b.style.setProperty('--c', c.color);
  Object.assign(b.style, { left: pct(c.x - 6.5, CASE.W), width: pct(13, CASE.W), top: pct(CASE.D - c.y - 6.5, CASE.D), height: pct(13, CASE.D) });
  b.textContent = c.name;
  b.setAttribute('aria-label', `Play a ${c.name} chord`);
  b.addEventListener('click', () => pressChord(i));
  document.getElementById('flatChords').appendChild(b);
});
document.querySelectorAll('.flat-knobs i').forEach((el, i) => {
  el.style.left = pct(KNOBS[i][0], CASE.W);
  el.style.top = pct(CASE.D - KNOBS[i][1], CASE.D);
});
(function flatTick() {
  if (screenState.bounce > 0 && html.dataset.edition === 'flat') {
    screenState.bounce += 0.23;
    if (screenState.bounce > Math.PI * 4) screenState.bounce = 0;
    drawScreen(flatCtx);
  }
  requestAnimationFrame(flatTick);
})();

/* ---------- computer keyboard plays the synth ---------- */
const press3d = {};
window.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  if (html.dataset.edition === 'a11y') return;
  if (/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target.tagName) && e.key !== 'Escape') {
    if (e.target.tagName !== 'BUTTON') return;
  }
  if (!chat.hidden || document.querySelector('dialog[open]')) return;
  const k = e.key.toLowerCase();
  if (KEYBOARD[k]) {
    const note = KEYBOARD[k];
    pressNote(note);
    const b = flatButtons[note];
    if (b) { b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 130); }
    if (press3d.note) press3d.note(note);
  } else if (/^[1-6]$/.test(k)) {
    pressChord(Number(k) - 1);
    if (press3d.chord) press3d.chord(Number(k) - 1);
  }
});

/* ---------- views ---------- */
let started3d = false;
function setEdition(ed, save) {
  html.dataset.edition = ed;
  document.querySelectorAll('button[data-edition]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.edition === ed)));
  if (save) { try { localStorage.setItem('edition', ed); } catch (e) {} }
  if (ed === '3d' && !started3d) start3d();
  refreshScreen();
}
document.querySelectorAll('button[data-edition]').forEach((b) => b.addEventListener('click', () => setEdition(b.dataset.edition, true)));

/* ---------- messages ---------- */
const chat = document.getElementById('chat');
const chatLog = document.getElementById('chatLog');
const chatInput = document.getElementById('chatInput');
const chatFab = document.getElementById('chatFab');
const ANSWERS = {
  nasa: ['Tell me about NASA', 'i led a four-person NASA HUNCH team and owned all the electrical work on our mars trash ejector: wiring, soldering, sensors and every line of control code. the hatch interlock checks a limit switch every 10 ms and aborts if the inner hatch opens. we made it to final design review in houston, and NASA kept the prototype.'],
  synth: ['What’s the synth?', 'it’s a pocket chord synth i’m designing from scratch. hold a chord type, press one note, and the whole chord plays. inside: an ESP32 with a touchscreen, a DAC for headphones and a speaker, a key matrix and four knobs, all in a 218 x 120 x 28 mm printed case. the 3D model up top uses its real dimensions.'],
  signalscope: ['What’s SignalScope?', 'a live map of parks on the air activations with band and solar conditions next to it. i’m a ham (KE2JDL), and i wanted one place to see who’s on the air and which bands are open.'],
  odyssey: ['What did you do at OdysseyRe?', 'i was an AI engineering intern in summer 2025. i evaluated internal AI prototypes with SQL and Python, pseudocoded two internal tools, wrote evaluation reports for leadership, and taught 100+ engineers and IT staff how transformers work.'],
  study: ['What are you studying?', 'electrical, computer and systems engineering at RPI, class of 2030. it’s a dual major: electrical engineering plus computer and systems engineering. i finished my first semester with a 4.0, with minors in strategic communication and quantum computing. this spring it’s data structures, computer components and operations, multivariable calc, physics I and strategic writing.'],
  poly: ['What do you do at the Poly?', 'i’m the composing editor at The Polytechnic, RPI’s student paper, so i lay out the pages. 8 tabloids so far. i also write <i>Burden of Proof</i>, a philosophy and policy column about who holds power and who gets to check it.'],
  debate: ['Tell me about debate', 'i debated all four years of high school, mostly LD. i won the NY state title in varsity LD in 2025 and broke at NCFL grand nationals in public forum with Noah Berlin. now i debate for RPI, and in december 2026 i won the novice NFA-LD division at the hampden-sydney invitational.'],
  robotics: ['Robotics?', 'i captained FRC team 3624, a 60+ person team, and we raised $10,000 in grants and sponsorship. i also founded women in STEMinar, which grew past 100 attendees and got picked up by another team.'],
  radio: ['Why amateur radio?', 'i hold a general class license, callsign KE2JDL, and i’m part of W2SZ, RPI’s amateur radio club. it’s also why i built SignalScope.'],
  writing: ['You wrote a book?', 'i did! it’s called <a href="https://www.amazon.com/Ode-You-Anyaa-Sachdev/dp/B0F1X7HSMZ"><i>An Ode to You</i></a>, and it’s about resilience, grief, loss and purpose.'],
  awards: ['Proudest wins?', 'NASA keeping our prototype, winning the NY state title in varsity LD, being an international computer science competition finalist (out of 3,800+ students), and FIRST dean’s list semifinalist.'],
  campus: ['What are you involved in?', 'the Poly (late on tabloid nights), RPI debate, W2SZ radio club, and the indian student association.'],
  fun: ['Fun facts', 'matcha, the color blue, page layout, and stars. obviously the stars.'],
  internship: ['Are you looking for an internship?', 'yes! i’m looking for a summer 2027 engineering internship in hardware, embedded or software. email me at <a href="mailto:sachda2@rpi.edu">sachda2@rpi.edu</a>.'],
  resume: ['Can I see your résumé?', 'of course, here it is: <a href="assets/anyaa-sachdev-resume.pdf">résumé (PDF)</a>.'],
  contact: ['How do I reach you?', 'email me at <a href="mailto:sachda2@rpi.edu">sachda2@rpi.edu</a>, or find me on <a href="https://www.linkedin.com/in/anyaasachdev/">LinkedIn</a> and <a href="https://github.com/anyaasachdev">GitHub</a>.'],
};
const TOPICS = ['nasa', 'synth', 'debate', 'poly', 'internship', 'study', 'odyssey', 'signalscope', 'robotics', 'awards', 'campus', 'writing', 'fun', 'contact'];
const TOPIC_LABELS = { nasa: 'NASA HUNCH', synth: 'the synth', debate: 'debate', poly: 'the Poly', internship: 'internships', study: 'what I study', odyssey: 'OdysseyRe', signalscope: 'SignalScope', robotics: 'robotics', awards: 'awards', campus: 'campus', writing: 'my book', fun: 'fun facts', contact: 'contact' };
const KEYWORDS = [
  ['nasa', /nasa|hunch|mars|trash|eject|airlock|houston/], ['synth', /synth|instrument|chord|esp32|monkey|george/],
  ['signalscope', /signal|pota|parks on the air|map/], ['odyssey', /odyssey|intern(ship)? (at|with)|insurance|transformer/],
  ['internship', /internship|hire|hiring|job|summer|available|looking/], ['study', /study|major|degree|rpi|class|course|minor|school/],
  ['poly', /poly|newspaper|paper|column|layout|composing|tabloid/], ['debate', /debate|\bld\b|lincoln|public forum|nfa|state champ|ncfl/],
  ['robotics', /robot|frc|first|steminar|women in/], ['radio', /radio|ham|callsign|ke2jdl|w2sz/], ['writing', /book|ode|write|author|substack/],
  ['awards', /award|honor|proud|achievement|win/], ['campus', /club|involved|campus|isa|indian student/], ['resume', /resume|résumé|cv/],
  ['contact', /contact|email|reach|linkedin|github/], ['fun', /fun|fact|like|favorite|hobby|star/],
];

function bubble(cls, content, asHtml) {
  const b = document.createElement('div');
  b.className = 'bubble ' + cls;
  if (asHtml) b.innerHTML = content; else b.textContent = content;
  chatLog.appendChild(b);
  chatLog.scrollTop = chatLog.scrollHeight;
  return b;
}
function reply(answerHtml) {
  const t = bubble('in typing', '• • •');
  const calm = html.dataset.edition === 'a11y' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(() => { t.remove(); bubble('in', answerHtml, true); }, calm ? 0 : 550);
}
function ask(key, text) {
  bubble('out', text || ANSWERS[key][0]);
  reply(ANSWERS[key][1]);
}
TOPICS.forEach((k) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = TOPIC_LABELS[k];
  b.addEventListener('click', () => ask(k));
  document.getElementById('chatTopics').appendChild(b);
});
document.getElementById('chatForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const q = chatInput.value.trim();
  if (!q) return;
  chatInput.value = '';
  const lower = q.toLowerCase();
  const hit = KEYWORDS.find(([, re]) => re.test(lower));
  bubble('out', q);
  if (/^(hi|hey|hello|yo|hii+)\b/.test(lower) && !hit) reply('hi!! ask me about my projects, debate, the Poly, or tap a topic below.');
  else reply(hit ? ANSWERS[hit[0]][1] : 'i haven’t added an answer for that one yet. try a topic below, or email me at <a href="mailto:sachda2@rpi.edu">sachda2@rpi.edu</a>.');
});
let chatGreeted = false;
function openChat() {
  chat.hidden = false;
  chatFab.setAttribute('aria-expanded', 'true');
  if (!chatGreeted) {
    chatGreeted = true;
    bubble('in', 'hi! you found the chat :)');
    bubble('in', 'ask me anything about my work, or tap a topic below.');
  }
  chatInput.focus();
}
function closeChat() {
  chat.hidden = true;
  chatFab.setAttribute('aria-expanded', 'false');
  chatFab.focus();
}
document.querySelectorAll('[data-open-chat]').forEach((b) => b.addEventListener('click', () => (chat.hidden ? openChat() : closeChat())));
document.getElementById('chatClose').addEventListener('click', closeChat);
chat.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeChat(); });

/* ---------- photo album ---------- */
const lightbox = document.getElementById('lightbox');
document.querySelectorAll('.polaroid').forEach((p) => {
  p.addEventListener('click', () => {
    const img = p.querySelector('img');
    document.getElementById('lightboxImg').src = p.dataset.full;
    document.getElementById('lightboxImg').alt = img.alt;
    document.getElementById('lightboxCap').textContent = p.querySelector('span').textContent;
    lightbox.showModal();
  });
});
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });

/* ---------- george's tour ---------- */
const TOUR = [
  ['top', 'hi, i’m george. i live on anyaa’s synth. want a quick tour? it’s seven stops.'],
  ['highlights', 'start here. these are the big ones: a state title, a NASA review, and a lot of late nights at the paper.'],
  ['synth', 'this is the synth i live in. she’s designing it from zero, pins, case and all.'],
  ['hunch', 'her airlock passed NASA’s final design review, and NASA kept it. i’m still not over it.'],
  ['beyond', 'she also lays out RPI’s newspaper and wins debate rounds. not at the same time. usually.'],
  ['album', 'the photo album. tap any photo to see it bigger.'],
  ['contact', 'want to work with her? email’s right here. or tap “message anyaa” in the corner for quick answers. bye for now!'],
];
const tour = document.getElementById('tour');
const tourText = document.getElementById('tourText');
let tourStep = 0;
function showTour(i) {
  tourStep = Math.max(0, Math.min(TOUR.length - 1, i));
  const [id, line] = TOUR[tourStep];
  tourText.textContent = line;
  document.getElementById('tourBack').disabled = tourStep === 0;
  document.getElementById('tourNext').textContent = tourStep === TOUR.length - 1 ? 'Done' : 'Next';
  const target = document.getElementById(id);
  if (target) {
    target.scrollIntoView({ behavior: html.dataset.edition === 'a11y' ? 'auto' : 'smooth', block: 'start' });
    flash(id);
  }
  screenState.awake = true;
  screenState.tag = `TOUR ${tourStep + 1}/${TOUR.length}`;
  screenState.kicker = 'george says';
  screenState.title = line;
  bounce();
  refreshScreen();
}
document.getElementById('tourStart').addEventListener('click', () => { tour.hidden = false; showTour(0); document.getElementById('tourNext').focus(); });
document.getElementById('tourNext').addEventListener('click', () => (tourStep === TOUR.length - 1 ? endTour() : showTour(tourStep + 1)));
document.getElementById('tourBack').addEventListener('click', () => showTour(tourStep - 1));
document.getElementById('tourEnd').addEventListener('click', endTour);
tour.addEventListener('keydown', (e) => { if (e.key === 'Escape') endTour(); });
function endTour() {
  tour.hidden = true;
  screenState.tag = 'GEORGE';
  screenState.kicker = 'tour over';
  screenState.title = 'press a key to open a section';
  refreshScreen();
  document.getElementById('tourStart').focus();
}

/* ---------- 3D blueprint ---------- */
// lopsided star outlines: [angle, radius] pairs
const STAR_SHAPES = [
  [[-0.014, 0.985], [0.592, 0.431], [1.249, 0.837], [1.859, 0.448], [2.555, 0.819], [3.066, 0.373], [3.816, 0.939], [4.26, 0.498], [5.11, 0.931], [5.654, 0.382]],
  [[-0.284, 0.812], [0.263, 0.394], [0.853, 0.893], [1.58, 0.478], [2.227, 0.928], [2.851, 0.453], [3.469, 0.856], [4.227, 0.499], [4.817, 0.942], [5.32, 0.392]],
  [[-0.23, 0.953], [0.478, 0.479], [1.103, 0.992], [1.842, 0.36], [2.317, 0.982], [3.008, 0.497], [3.619, 0.815], [4.303, 0.469], [4.845, 0.817], [5.488, 0.495]],
  [[0.063, 0.849], [0.687, 0.368], [1.483, 0.836], [2.054, 0.423], [2.594, 0.946], [3.208, 0.45], [3.833, 0.884], [4.484, 0.398], [5.294, 0.961], [5.763, 0.484]],
];

async function start3d() {
  started3d = true;
  const host = document.getElementById('stage3d');
  let THREE, OrbitControls, RoundedBoxGeometry, renderer;
  try {
    THREE = await import('three');
    ({ OrbitControls } = await import('./assets/vendor/OrbitControls.js'));
    ({ RoundedBoxGeometry } = await import('./assets/vendor/RoundedBoxGeometry.js'));
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) {
    setEdition('flat', false);
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  camera.position.set(0, 20, 24);
  scene.add(new THREE.HemisphereLight(0xdfe9ff, 0x0a2a6e, 2.0));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(6, 14, 10);
  scene.add(sun);

  const synth = new THREE.Group();
  scene.add(synth);
  const X = (mm) => (mm - CASE.W / 2) / 10;
  const Z = (mm) => (CASE.D / 2 - mm) / 10;
  const TOP = CASE.H / 20;
  const lineMat = new THREE.LineBasicMaterial({ color: 0xeaf2ff, transparent: true, opacity: 0.9 });
  const faint = new THREE.LineBasicMaterial({ color: 0xb4c9f2, transparent: true, opacity: 0.55 });
  const outline = (mesh, mat = lineMat, angle = 25) => {
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, angle), mat);
    mesh.add(e);
    return mesh;
  };
  const solid = (hex, op = 1) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.8, transparent: op < 1, opacity: op });

  synth.add(outline(new THREE.Mesh(new RoundedBoxGeometry(CASE.W / 10, CASE.H / 10, CASE.D / 10, 4, 0.55), solid(0x1d4aa8, 0.92)), lineMat, 30));

  // screen
  const scrCanvas = document.createElement('canvas');
  scrCanvas.width = 552; scrCanvas.height = 400;
  const scrCtx = scrCanvas.getContext('2d');
  const scrTex = new THREE.CanvasTexture(scrCanvas);
  scrTex.colorSpace = THREE.SRGBColorSpace;
  scrTex.anisotropy = 4;
  const sx = X(SCREEN.x + SCREEN.w / 2), sz = Z(SCREEN.y + SCREEN.h / 2);
  const bezel = outline(new THREE.Mesh(new THREE.BoxGeometry(SCREEN.w / 10 + 0.5, 0.08, SCREEN.h / 10 + 0.5), solid(0x0b1c48)));
  bezel.position.set(sx, TOP + 0.02, sz);
  synth.add(bezel);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.w / 10, SCREEN.h / 10), new THREE.MeshBasicMaterial({ map: scrTex, toneMapped: false }));
  screen.rotation.x = -Math.PI / 2;
  screen.position.set(sx, TOP + 0.07, sz);
  synth.add(screen);
  const paint3d = () => { drawScreen(scrCtx); scrTex.needsUpdate = true; };
  screenListeners.push(paint3d);
  paint3d();

  // keys and chord buttons
  const clickable = [];
  function labelTex(text) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 200;
    const x = c.getContext('2d');
    x.fillStyle = '#eaf2ff'; x.textAlign = 'center';
    x.font = '500 60px "IBM Plex Mono", monospace';
    x.fillText(text, 128, 150);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  function addButton(w, d, h, hex, x, z, label, onPress, edgeMat) {
    const g = new THREE.Group();
    const m = outline(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(0.12, h / 3)), solid(hex)), edgeMat || lineMat, 30);
    g.add(m);
    if (label) {
      const lab = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.8, d * 0.8), new THREE.MeshBasicMaterial({ map: labelTex(label), transparent: true, toneMapped: false }));
      lab.rotation.x = -Math.PI / 2;
      lab.position.y = h / 2 + 0.005;
      g.add(lab);
    }
    const restY = TOP + h / 2;
    g.position.set(x, restY, z);
    g.userData = { restY, depth: 0, onPress };
    m.userData.group = g;
    clickable.push(m);
    synth.add(g);
    return g;
  }
  const keyGroups = {};
  keyLayout().forEach((k) => {
    keyGroups[k.note] = addButton(KEY_W / 10, KEY_D / 10, 0.42, k.black ? 0x0d2257 : 0x2b5fc4, X(k.x), Z(k.y), k.note, () => pressNote(k.note));
  });
  const chordGroups = chordLayout().map((c, i) => addButton(1.3, 1.3, 0.5, 0x1d4aa8, X(c.x), Z(c.y), null, () => pressChord(i),
    new THREE.LineBasicMaterial({ color: new THREE.Color(c.color) })));

  const knobs = KNOBS.map(([kx, ky], i) => {
    const g = new THREE.Group();
    g.add(outline(new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 1.1, 16), solid(i === 0 ? 0x8a6d12 : 0x1d4aa8)), i === 0 ? new THREE.LineBasicMaterial({ color: 0xffd23f }) : lineMat, 10));
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.5), new THREE.MeshBasicMaterial({ color: 0xffd23f }));
    tick.position.set(0, 0.57, -0.45);
    g.add(tick);
    g.position.set(X(kx), TOP + 0.55, Z(ky));
    synth.add(g);
    return g;
  });

  // dimension lines, like a drawing
  function textSprite(text) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const x = c.getContext('2d');
    x.fillStyle = '#b4c9f2'; x.textAlign = 'center';
    x.font = '500 36px "IBM Plex Mono", monospace';
    x.fillText(text, 128, 44);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true }));
    s.scale.set(3.2, 0.8, 1);
    return s;
  }
  function dimension(a, b, offset, label) {
    const pts = [a.clone().add(offset), b.clone().add(offset)];
    const g = new THREE.Group();
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), faint));
    [a, b].forEach((p) => g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([p, p.clone().add(offset.clone().multiplyScalar(1.25))]), faint)));
    const s = textSprite(label);
    s.position.copy(pts[0].clone().lerp(pts[1], 0.5)).add(offset.clone().normalize().multiplyScalar(0.6));
    g.add(s);
    synth.add(g);
  }
  const hw = CASE.W / 20, hd = CASE.D / 20, hh = CASE.H / 20;
  dimension(new THREE.Vector3(-hw, -hh, hd), new THREE.Vector3(hw, -hh, hd), new THREE.Vector3(0, 0, 1.4), '218 mm');
  dimension(new THREE.Vector3(hw, -hh, hd), new THREE.Vector3(hw, -hh, -hd), new THREE.Vector3(1.4, 0, 0), '120 mm');
  dimension(new THREE.Vector3(-hw, -hh, hd), new THREE.Vector3(-hw, hh, hd), new THREE.Vector3(-1.4, 0, 0), '28 mm');

  // lopsided yellow stars: three stickers on the case, more floating around it
  const starGeos = STAR_SHAPES.map((pts, si) => {
    const shape = new THREE.Shape();
    pts.forEach(([a, r], i) => {
      const px = Math.cos(a + Math.PI / 2) * r, py = Math.sin(a + Math.PI / 2) * r;
      i ? shape.lineTo(px, py) : shape.moveTo(px, py);
    });
    return new THREE.ExtrudeGeometry(shape, { depth: si % 2 ? 0.2 : 0.14, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 2 });
  });
  const starMat = new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0x5a4300, roughness: 0.35, metalness: 0.2 });
  [[140, 106, 0.8, 0], [206, 46, 0.6, 2], [7, 112, 0.5, 3]].forEach(([px, py, s, si], i) => {
    const st = new THREE.Mesh(starGeos[si], starMat);
    st.rotation.x = -Math.PI / 2;
    st.rotation.z = 0.4 - i * 0.6;
    st.scale.set(s, s, 0.25);
    st.position.set(X(px), TOP + 0.01, Z(py));
    synth.add(st);
  });
  const floaters = [];
  for (let i = 0; i < 14; i++) {
    const st = new THREE.Mesh(starGeos[i % 4], starMat);
    const a = (i / 14) * Math.PI * 2 + 0.2;
    const r = 13.5 + (i % 3) * 1.8;
    st.position.set(Math.cos(a) * r, 1 + ((i * 37) % 8) - 2.5, Math.sin(a) * r * 0.7 - 2.5);
    st.scale.setScalar(0.32 + (i % 4) * 0.12);
    st.userData = { a, y: st.position.y, spin: 0.25 + (i % 5) * 0.12 };
    scene.add(st);
    floaters.push(st);
  }
  const bursts = [];
  starBurst = (color) => {
    const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), emissive: new THREE.Color(color).multiplyScalar(0.3), roughness: 0.4 });
    for (let i = 0; i < 9; i++) {
      const st = new THREE.Mesh(starGeos[i % 4], mat);
      st.scale.setScalar(0.26);
      st.position.set(sx, TOP + 0.6, sz);
      const a = (i / 9) * Math.PI * 2;
      st.userData = { v: new THREE.Vector3(Math.cos(a) * 0.09, 0.16 + (i % 3) * 0.03, Math.sin(a) * 0.09), life: 1 };
      scene.add(st);
      bursts.push(st);
    }
  };
  press3d.note = (n) => { if (keyGroups[n]) keyGroups[n].userData.depth = 0.28; };
  press3d.chord = (i) => { chordGroups[i].userData.depth = 0.28; };

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0, 0.8);
  Object.assign(controls, { enableZoom: false, enablePan: false, enableDamping: true, minPolarAngle: 0.2, maxPolarAngle: 1.25, minAzimuthAngle: -1.0, maxAzimuthAngle: 1.0 });
  let lastInteract = -10;
  controls.addEventListener('start', () => { lastInteract = clock.elapsedTime; });

  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  let downAt = null;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
  el.addEventListener('pointerup', (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
    const g = pick(e);
    if (g) { g.userData.depth = 0.28; g.userData.onPress(); }
  });
  el.addEventListener('pointermove', (e) => { el.style.cursor = pick(e) ? 'pointer' : ''; });
  function pick(e) {
    const r = el.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hits = ray.intersectObjects(clickable, false);
    return hits.length ? hits[0].object.userData.group : null;
  }

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 1.15 ? 42 : 30;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host);
  resize();

  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(host);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!visible || document.hidden || html.dataset.edition !== '3d') return;
    const t = clock.elapsedTime;
    const still = calm.matches;
    if (!still && t - lastInteract > 4) synth.rotation.y = Math.sin(t * 0.35) * 0.09;
    clickable.forEach((m) => {
      const g = m.userData.group;
      g.userData.depth *= 0.82;
      g.position.y = g.userData.restY - g.userData.depth;
    });
    if (!still) {
      knobs.forEach((k, i) => { k.rotation.y = Math.sin(t * 0.5 + i) * 0.6; });
      floaters.forEach((s) => {
        const u = s.userData;
        s.position.y = u.y + Math.sin(t * 0.6 + u.a * 3) * 0.5;
        s.rotation.y += dt * u.spin;
        s.rotation.x = Math.sin(t * 0.4 + u.a) * 0.4;
      });
    }
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.position.add(b.userData.v);
      b.userData.v.y -= 0.006;
      b.rotation.z += 0.15;
      b.userData.life -= dt * 0.8;
      if (b.userData.life <= 0) { scene.remove(b); bursts.splice(i, 1); }
    }
    if (screenState.bounce > 0) {
      screenState.bounce += dt * 14;
      if (screenState.bounce > Math.PI * 4) screenState.bounce = 0;
      paint3d();
    }
    controls.update();
    renderer.render(scene, camera);
  });
}

setEdition(html.dataset.edition || '3d', false);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshScreen);
