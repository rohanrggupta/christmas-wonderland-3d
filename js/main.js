import * as THREE from 'three';
import { createWorld } from './world.js?v=16';
import { createCouple, createBmwM5, createSantaSleigh } from './characters.js?v=16';
import { createStationsAndMuseum } from './stations.js?v=16';
import { createAudioEngine } from './audio.js?v=16';

const STORAGE_KEY = 'christmas_wonderland_custom_v1';

const defaultConfig = () => ({
  partner: 'Anchal',
  sender: 'Rohan',
  introTitle: 'A Christmas surprise for Anchal',
  introSub:
    'Turn your sound on and watch the story, or take control: walk them around, find the 7 glowing circles, and explore the Museum of Us.',
  letter:
    "Every snowy street, every twinkling light, and every quiet winter night feels warmer with you by my side.\n\nThank you for filling my year with laughter, late-night talks, and the kind of magic that makes even the coldest December feel like home.\n\nHere's to many more Christmases together.",
  stationMessages: {
    photo: 'Say cheese, Anchal & Rohan! 📸',
    love: 'Dance with me, Anchal! ❤️',
    stars: 'Make a wish, Anchal… 🌠',
    lanterns: 'Make a wish and let it fly… 🏮',
    santa: 'Ho ho ho! Santa brought a gift for Anchal! 🎅',
    fireworks: 'Crackers for Anchal & Rohan! 🎆',
    museum: 'Welcome to the Museum of Us 🖼️',
  },
  museumPhotos: [
    { dataUrl: null, caption: 'First Snow' },
    { dataUrl: null, caption: 'Warm Cocoa' },
    { dataUrl: null, caption: 'Starry Walk' },
    { dataUrl: null, caption: 'Cozy Laughs' },
    { dataUrl: null, caption: 'Winter Magic' },
    { dataUrl: null, caption: 'Hand in Hand' },
    { dataUrl: null, caption: 'Under the Lights' },
    { dataUrl: null, caption: 'Our Favorite Song' },
    { dataUrl: null, caption: 'Forever & Always' },
  ],
  museumMusicDataUrl: null,
  museumMusicName: '',
});

function loadSavedConfig() {
  const base = defaultConfig();
  if (!isOwnerEditMode) return base;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    return {
      ...base,
      ...parsed,
      stationMessages: { ...base.stationMessages, ...(parsed.stationMessages || {}) },
      museumPhotos: Array.isArray(parsed.museumPhotos) && parsed.museumPhotos.length === 9
        ? parsed.museumPhotos
        : base.museumPhotos,
    };
  } catch {
    return base;
  }
}

const isOwnerEditMode = new URLSearchParams(window.location.search).get('edit') === '1';
const config = loadSavedConfig();

// Hide edit controls synchronously unless ?edit=1 is present
if (!isOwnerEditMode) {
  document.getElementById('bCust')?.classList.add('hidden');
  document.getElementById('bCustIntro')?.classList.add('hidden');
  document.getElementById('musUploadBtn')?.classList.add('hidden');
}

// Check URL hash (#gift=...) or static gift-config.json for shared/hosted gifts
async function loadSharedGiftIfPresent() {
  try {
    if (window.location.hash.startsWith('#gift=')) {
      const encoded = window.location.hash.slice(6);
      const json = decodeURIComponent(escape(atob(encoded)));
      const shared = JSON.parse(json);
      Object.assign(config, shared);
    } else {
      const res = await fetch('./gift-config.json?v=16', { cache: 'no-store' });
      if (res.ok) {
        const baked = await res.json();
        Object.assign(config, baked);
      }
    }
  } catch {
    // No shared config; keep local/default config
  }

  syncPersonalization();
}

const state = {
  hugSent: false,
  inMuseum: false,
  cutscene: false,
  started: false,
  speedLevel: 0,
  visited: new Set(),
};

const speeds = [
  { label: 'Walk 1x', val: 5.5 },
  { label: 'Jog 2x', val: 9.5 },
  { label: 'Run 3x', val: 14.0 },
];

// DOM Elements
const canvas = document.getElementById('c');
const loadFill = document.getElementById('loadFill');
const introTitleEl = document.getElementById('introTitle');
const introSubEl = document.getElementById('introSub');
const countdownEl = document.getElementById('countdown');
const bOpen = document.getElementById('bOpen');
const capEl = document.getElementById('cap');
const signPrompt = document.getElementById('signPrompt');
const gArrWrap = document.getElementById('gArrWrap');
const gArr = document.getElementById('gArr');
const gT = document.getElementById('gT');
const gDist = document.getElementById('gDist');
const gN = document.getElementById('gN');
const gHint = document.getElementById('gHint');
let currentGuideAngle = null;

document.getElementById('guide').addEventListener('click', () => {
  if (!state.inMuseum && currentGuideAngle !== null) {
    camYaw = currentGuideAngle + Math.PI;
  }
});
const pillA = document.getElementById('pillA');
const pillB = document.getElementById('pillB');
const musUI = document.getElementById('musUI');
const musExit = document.getElementById('musExit');
const fadeEl = document.getElementById('fade');

// Three.js Setup
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 220);
camera.position.set(0, 7, 26);

const world = createWorld(scene);
const couple = createCouple(scene);
const bmwM5 = createBmwM5(scene);
const santa = createSantaSleigh(scene);
const stations = createStationsAndMuseum(scene);
const audio = createAudioEngine();

let camYaw = 0;
let camPitch = 0.34;
let camDist = 11.5;

function saveConfig() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore quota errors if very large images are uploaded
  }
}

function syncPersonalization() {
  introTitleEl.textContent = config.introTitle;
  introSubEl.textContent = config.introSub;
  pillA.textContent = config.partner;
  pillB.textContent = config.sender;
  document.getElementById('ltrTitle').textContent = `Merry Christmas, ${config.partner}!`;
  document.getElementById('ltrBody').textContent = config.letter;
  document.getElementById('ltrSign').textContent = `With love, ${config.sender}`;
  document.getElementById('pCap').textContent = `${config.partner} & ${config.sender} · Christmas`;
  config.museumPhotos.forEach((p, idx) => {
    stations.setCustomPhotoAt(idx, p.dataUrl, p.caption);
  });
  audio.setMuseumAudio(config.museumMusicDataUrl || null);
}
syncPersonalization();
loadSharedGiftIfPresent();

// Resize & compress uploaded image to Data URL for smooth GPU & localStorage usage
function fileToCompressedDataUrl(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 640;
        const scale = Math.min(1, maxW / img.width);
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// Countdown to Christmas
function updateCountdown() {
  const now = new Date();
  let xmas = new Date(now.getFullYear(), 11, 25, 0, 0, 0);
  if (now > xmas && now.getDate() > 25) {
    xmas = new Date(now.getFullYear() + 1, 11, 25, 0, 0, 0);
  }
  const diff = Math.max(0, xmas - now);
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  countdownEl.textContent =
    diff === 0
      ? '✨ It’s Christmas Day! ✨'
      : `${d} days · ${h} hrs · ${m} min · ${s} sec`;
}
updateCountdown();
setInterval(updateCountdown, 1000);

// Caption Helper
let capTimeout = null;
function showCaption(text, duration = 3800) {
  capEl.textContent = text;
  capEl.classList.add('show');
  clearTimeout(capTimeout);
  capTimeout = setTimeout(() => capEl.classList.remove('show'), duration);
}

// Loading Reveal
setTimeout(() => {
  loadFill.style.width = '65%';
}, 200);
setTimeout(() => {
  loadFill.style.width = '100%';
  setTimeout(() => document.body.classList.remove('ks-wait'), 350);
}, 650);

// BMW M5 Competition Arrival Cutscene -> Play Mode
let entryTime = 0;
bOpen.addEventListener('click', () => {
  if (state.started) return;
  state.started = true;
  state.cutscene = true;
  document.body.classList.add('play');
  bOpen.blur();
  canvas.focus();
  audio.startMusic();
  audio.playChime();
  showCaption('Arriving in style in our BMW M5 Competition… 🏎️💨', 3400);
  entryTime = 0;
});

// Controls: Keyboard + Virtual Joystick + Drag Orbit
canvas.tabIndex = 0;
const keys = new Set();
function isTypingTarget() {
  const tag = document.activeElement?.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}
document.addEventListener('keydown', (e) => {
  if (isTypingTarget()) return;
  if (e.code) keys.add(e.code);
  if (e.key) keys.add(e.key.toLowerCase());
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
    e.preventDefault();
  }
}, true);
document.addEventListener('keyup', (e) => {
  if (e.code) keys.delete(e.code);
  if (e.key) keys.delete(e.key.toLowerCase());
}, true);
window.addEventListener('blur', () => keys.clear());

let joyVec = { x: 0, y: 0 };
const joyEl = document.getElementById('joy');
const knobEl = document.getElementById('knob');
let joyActive = false;

function handleJoyMove(clientX, clientY) {
  const rect = joyEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const maxR = rect.width * 0.36;
  let dx = clientX - cx;
  let dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  knobEl.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  joyVec.x = dx / maxR;
  joyVec.y = dy / maxR;
}

joyEl.addEventListener('pointerdown', (e) => {
  joyActive = true;
  joyEl.setPointerCapture(e.pointerId);
  handleJoyMove(e.clientX, e.clientY);
});
joyEl.addEventListener('pointermove', (e) => {
  if (joyActive) handleJoyMove(e.clientX, e.clientY);
});
joyEl.addEventListener('pointerup', () => {
  joyActive = false;
  joyVec = { x: 0, y: 0 };
  knobEl.style.transform = 'translate(-50%, -50%)';
});

let dragActive = false;
let dragMoved = 0;
let lastPtr = { x: 0, y: 0 };
let walkTarget = null;
const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

canvas.addEventListener('pointerdown', (e) => {
  canvas.focus();
  dragActive = true;
  dragMoved = 0;
  lastPtr = { x: e.clientX, y: e.clientY };
});
window.addEventListener('pointermove', (e) => {
  if (!dragActive) return;
  const dx = e.clientX - lastPtr.x;
  const dy = e.clientY - lastPtr.y;
  dragMoved += Math.hypot(dx, dy);
  lastPtr = { x: e.clientX, y: e.clientY };
  camYaw -= dx * 0.007;
  camPitch = THREE.MathUtils.clamp(camPitch + dy * 0.005, 0.12, 0.95);
});
window.addEventListener('pointerup', (e) => {
  if (dragActive && dragMoved < 6 && state.started && !state.cutscene && e.target === canvas) {
    const ndc = new THREE.Vector2(
      (e.clientX / window.innerWidth) * 2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);
    const hit = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(groundPlane, hit)) {
      walkTarget = hit;
    }
  }
  dragActive = false;
});
canvas.addEventListener(
  'wheel',
  (e) => {
    camDist = THREE.MathUtils.clamp(camDist + e.deltaY * 0.01, 5.5, 24);
  },
  { passive: true }
);

document.getElementById('zIn').addEventListener('click', () => {
  camDist = THREE.MathUtils.clamp(camDist - 2, 5.5, 24);
});
document.getElementById('zOut').addEventListener('click', () => {
  camDist = THREE.MathUtils.clamp(camDist + 2, 5.5, 24);
});

const bMus = document.getElementById('bMus');
bMus.addEventListener('click', () => {
  const on = audio.toggle();
  bMus.classList.toggle('is-off', !on);
});

const bVol = document.getElementById('bVol');
const volSlider = document.getElementById('volSlider');
const volPct = document.getElementById('volPct');
let lastNonZeroVol = 10;

function applyVolumePct(pct) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  if (clamped > 0) lastNonZeroVol = clamped;
  volSlider.value = String(clamped);
  volPct.textContent = `${clamped}%`;
  bVol.textContent = clamped === 0 ? '🔇' : clamped < 40 ? '🔉' : '🔊';
  audio.setVolume(clamped / 100);
}

volSlider.addEventListener('input', (e) => {
  applyVolumePct(Number(e.target.value));
});

bVol.addEventListener('click', () => {
  const cur = Number(volSlider.value);
  applyVolumePct(cur === 0 ? lastNonZeroVol : 0);
});

const bSpd = document.getElementById('bSpd');
const spdLbl = document.getElementById('spdLbl');
bSpd.addEventListener('click', () => {
  state.speedLevel = (state.speedLevel + 1) % speeds.length;
  spdLbl.textContent = speeds[state.speedLevel].label;
});

document.getElementById('bLove').addEventListener('click', () => {
  couple.setMode('dance', 4.5);
  audio.playChime();
  showCaption(config.stationMessages.love, 3200);
});

document.getElementById('bCrk').addEventListener('click', () => {
  stations.launchFireworks(couple.group.position.x, couple.group.position.z);
  audio.playCrackerSound();
  showCaption(config.stationMessages.fireworks, 3200);
});

// Polaroid Photo Capture
const flashEl = document.getElementById('flash');
const polarEl = document.getElementById('polar');
const pImg = document.getElementById('pImg');
const pSave = document.getElementById('pSave');

document.getElementById('bCam').addEventListener('click', () => {
  audio.playShutter();
  flashEl.classList.add('boom');
  setTimeout(() => flashEl.classList.remove('boom'), 80);

  renderer.render(scene, camera);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  pImg.src = dataUrl;
  pSave.href = dataUrl;
  polarEl.classList.remove('hidden');
});
document.getElementById('pClose').addEventListener('click', () => {
  polarEl.classList.add('hidden');
});

// Letter Modal
const cardWrap = document.getElementById('cardWrap');
const bReply = document.getElementById('bReply');
const hugNote = document.getElementById('hugNote');
document.getElementById('bLtr').addEventListener('click', () => {
  cardWrap.classList.remove('hidden');
});
document.getElementById('cClose').addEventListener('click', () => cardWrap.classList.add('hidden'));
document.getElementById('bCont').addEventListener('click', () => cardWrap.classList.add('hidden'));

bReply.addEventListener('click', () => {
  if (state.hugSent) return;
  state.hugSent = true;
  bReply.disabled = true;
  bReply.textContent = '💖 Hug sent';
  hugNote.textContent = `${config.sender} will know you loved it. Merry Christmas!`;
  hugNote.classList.remove('hidden');
  audio.playChime();
  for (let i = 0; i < 8; i++) couple.spawnHeart();
});

// Personalize Modal (Names, Messages, Museum Photos)
const custWrap = document.getElementById('custWrap');
const photoGrid = document.getElementById('photoGrid');
const museumMusicNameEl = document.getElementById('museumMusicName');
const bClearMusic = document.getElementById('bClearMusic');
let draftPhotos = [];
let draftMusicDataUrl = null;
let draftMusicName = '';

function updateMusicDraftUI() {
  if (draftMusicDataUrl && draftMusicName) {
    museumMusicNameEl.textContent = `🎵 ${draftMusicName}`;
    bClearMusic.classList.remove('hidden');
  } else {
    museumMusicNameEl.textContent = 'No custom song uploaded (uses default music)';
    bClearMusic.classList.add('hidden');
  }
}

document.getElementById('inMuseumMusic').addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    draftMusicDataUrl = reader.result;
    draftMusicName = file.name;
    updateMusicDraftUI();
  };
  reader.readAsDataURL(file);
});

bClearMusic.addEventListener('click', () => {
  draftMusicDataUrl = null;
  draftMusicName = '';
  document.getElementById('inMuseumMusic').value = '';
  updateMusicDraftUI();
});

// Custom .glb 3D Model Imports
document.getElementById('inGlbCar').addEventListener('change', async (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  const url = URL.createObjectURL(f);
  const ok = await bmwM5.replaceCarGlb(url, false);
  document.getElementById('glbCarStatus').textContent = ok ? `✅ ${f.name}` : '❌ Failed to load GLB';
});
document.getElementById('inGlbA').addEventListener('change', async (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  const url = URL.createObjectURL(f);
  const ok = await couple.replacePartnerGlb('A', url);
  document.getElementById('glbAStatus').textContent = ok ? `✅ ${f.name}` : '❌ Failed to load GLB';
});
document.getElementById('inGlbB').addEventListener('change', async (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  const url = URL.createObjectURL(f);
  const ok = await couple.replacePartnerGlb('B', url);
  document.getElementById('glbBStatus').textContent = ok ? `✅ ${f.name}` : '❌ Failed to load GLB';
});

function switchCustTab(tabName) {
  document.querySelectorAll('.cust-tab').forEach((t) => {
    t.classList.toggle('active', t.dataset.tab === tabName);
  });
  document.querySelectorAll('.tab-panel').forEach((p) => {
    p.classList.toggle('active', p.dataset.panel === tabName);
  });
}

document.querySelectorAll('.cust-tab').forEach((tab) => {
  tab.addEventListener('click', () => switchCustTab(tab.dataset.tab));
});

function renderPhotoGrid() {
  photoGrid.innerHTML = '';
  draftPhotos.forEach((slot, idx) => {
    const el = document.createElement('div');
    el.className = 'photo-slot';

    const thumbWrap = document.createElement('label');
    thumbWrap.className = 'photo-thumb-wrap';
    const img = document.createElement('img');
    img.src =
      slot.dataUrl ||
      `data:image/svg+xml;utf8,${encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='150'><rect width='100%' height='100%' fill='#1b3b6f'/><text x='50%' y='52%' dominant-baseline='middle' text-anchor='middle' fill='#ffd36e' font-family='sans-serif' font-size='18'>Frame #${idx + 1}</text></svg>`
      )}`;
    const badge = document.createElement('span');
    badge.className = 'photo-thumb-badge';
    badge.textContent = 'Upload Photo';
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.hidden = true;
    fileInput.addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      draftPhotos[idx].dataUrl = await fileToCompressedDataUrl(f);
      renderPhotoGrid();
    });
    thumbWrap.append(img, badge, fileInput);

    const capInput = document.createElement('input');
    capInput.type = 'text';
    capInput.maxLength = 40;
    capInput.placeholder = `Frame #${idx + 1} caption`;
    capInput.value = slot.caption || '';
    capInput.addEventListener('input', (e) => {
      draftPhotos[idx].caption = e.target.value;
    });

    el.append(thumbWrap, capInput);
    photoGrid.appendChild(el);
  });
}

document.getElementById('inPhotosBatch').addEventListener('change', async (e) => {
  const files = Array.from(e.target.files || []);
  for (let i = 0; i < Math.min(files.length, 9); i++) {
    draftPhotos[i].dataUrl = await fileToCompressedDataUrl(files[i]);
  }
  renderPhotoGrid();
});

function openPersonalize(defaultTab = 'names') {
  document.getElementById('inPartner').value = config.partner;
  document.getElementById('inSender').value = config.sender;
  document.getElementById('inIntroTitle').value = config.introTitle;
  document.getElementById('inIntroSub').value = config.introSub;
  document.getElementById('inLetter').value = config.letter;
  document.getElementById('msgPhoto').value = config.stationMessages.photo;
  document.getElementById('msgLove').value = config.stationMessages.love;
  document.getElementById('msgStars').value = config.stationMessages.stars;
  document.getElementById('msgLanterns').value = config.stationMessages.lanterns;
  document.getElementById('msgSanta').value = config.stationMessages.santa;
  document.getElementById('msgFireworks').value = config.stationMessages.fireworks;
  document.getElementById('msgMuseum').value = config.stationMessages.museum;

  draftPhotos = config.museumPhotos.map((p) => ({ ...p }));
  draftMusicDataUrl = config.museumMusicDataUrl || null;
  draftMusicName = config.museumMusicName || '';
  updateMusicDraftUI();
  renderPhotoGrid();
  switchCustTab(defaultTab);
  custWrap.classList.remove('hidden');
}

document.getElementById('bCust').addEventListener('click', () => openPersonalize('names'));
document.getElementById('bCustIntro').addEventListener('click', () => openPersonalize('names'));
document.getElementById('musUploadBtn').addEventListener('click', () => openPersonalize('photos'));
document.getElementById('custClose').addEventListener('click', () => custWrap.classList.add('hidden'));

document.getElementById('bResetCust').addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY);
  const fresh = defaultConfig();
  Object.assign(config, fresh);
  syncPersonalization();
  openPersonalize('names');
  showCaption('Reset to default wonderland ✨', 2800);
});

function collectFormIntoConfig() {
  const prevPartner = config.partner;
  config.partner = document.getElementById('inPartner').value.trim() || 'Anchal';
  config.sender = document.getElementById('inSender').value.trim() || 'Rohan';

  let nextIntro = document.getElementById('inIntroTitle').value.trim();
  if (!nextIntro || nextIntro === `A Christmas surprise for ${prevPartner}`) {
    nextIntro = `A Christmas surprise for ${config.partner}`;
  }
  config.introTitle = nextIntro;
  config.introSub = document.getElementById('inIntroSub').value.trim() || config.introSub;
  config.letter = document.getElementById('inLetter').value.trim() || config.letter;

  config.stationMessages = {
    photo: document.getElementById('msgPhoto').value.trim() || defaultConfig().stationMessages.photo,
    love: document.getElementById('msgLove').value.trim() || `Dance with me, ${config.partner}! ❤️`,
    stars: document.getElementById('msgStars').value.trim() || `Make a wish, ${config.partner}… 🌠`,
    lanterns: document.getElementById('msgLanterns').value.trim() || defaultConfig().stationMessages.lanterns,
    santa: document.getElementById('msgSanta').value.trim() || `Ho ho ho! Santa brought a gift for ${config.partner}! 🎅`,
    fireworks: document.getElementById('msgFireworks').value.trim() || `Crackers for ${config.partner} & ${config.sender}! 🎆`,
    museum: document.getElementById('msgMuseum').value.trim() || defaultConfig().stationMessages.museum,
  };

  config.museumPhotos = draftPhotos.map((p, idx) => ({
    dataUrl: p.dataUrl || null,
    caption: (p.caption || '').trim() || `Memory #${idx + 1}`,
  }));
  config.museumMusicDataUrl = draftMusicDataUrl;
  config.museumMusicName = draftMusicName;
}

document.getElementById('bExportGift').addEventListener('click', () => {
  collectFormIntoConfig();
  saveConfig();
  syncPersonalization();
  const exportPayload = { ...config, locked: true };
  const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'gift-config.json';
  a.click();
  URL.revokeObjectURL(a.href);
  showCaption('Downloaded gift-config.json! Put it in romantic-christmas-3d/ & host 🎁', 4500);
});

document.getElementById('bCopyLink').addEventListener('click', async () => {
  collectFormIntoConfig();
  saveConfig();
  syncPersonalization();
  const linkPayload = {
    partner: config.partner,
    sender: config.sender,
    introTitle: config.introTitle,
    introSub: config.introSub,
    letter: config.letter,
    stationMessages: config.stationMessages,
    locked: true,
  };
  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(linkPayload))));
  const shareUrl = `${window.location.origin}${window.location.pathname}#gift=${encoded}`;
  try {
    await navigator.clipboard.writeText(shareUrl);
    showCaption('Copied personalized gift link! (Photos require gift-config.json) 🔗', 4000);
  } catch {
    prompt('Copy her special gift link:', shareUrl);
  }
});

document.getElementById('custForm').addEventListener('submit', (e) => {
  e.preventDefault();
  collectFormIntoConfig();
  saveConfig();
  syncPersonalization();
  custWrap.classList.add('hidden');
  showCaption(`Saved for ${config.partner} & ${config.sender} ✨`, 3000);
});

// Museum Transition
function enterMuseum() {
  if (state.inMuseum) return;
  fadeEl.classList.add('active');
  setTimeout(() => {
    state.inMuseum = true;
    world.worldGroup.visible = false;
    bmwM5.group.visible = false;
    stations.museumGroup.visible = true;
    couple.group.position.set(200, 0, 12);
    couple.group.rotation.y = Math.PI;
    camYaw = 0;
    musUI.classList.remove('hidden');
    audio.enterMuseumMusic();
    gHint.textContent = 'Walk to each frame to read its caption, or upload photos';
    showCaption(config.stationMessages.museum, 4000);
    fadeEl.classList.remove('active');
  }, 450);
}

musExit.addEventListener('click', () => {
  if (!state.inMuseum) return;
  fadeEl.classList.add('active');
  setTimeout(() => {
    state.inMuseum = false;
    stations.museumGroup.visible = false;
    world.worldGroup.visible = true;
    bmwM5.group.visible = true;
    couple.group.position.set(0, 0, -24);
    musUI.classList.add('hidden');
    audio.exitMuseumMusic();
    gHint.textContent = 'Follow the arrow to the glowing circle';
    showCaption('Back out into the snow… ❄️', 3200);
    fadeEl.classList.remove('active');
  }, 450);
});

// Station Triggers
let santaAnim = 0;
let activeStation = null;

function triggerStation(st) {
  const firstVisit = !state.visited.has(st.id);
  if (firstVisit) {
    state.visited.add(st.id);
    gN.textContent = `${state.visited.size}/${stations.stationsDef.length}`;
    audio.playChime();
  }

  switch (st.id) {
    case 'photo':
      couple.setMode('wave', 3.5);
      showCaption(config.stationMessages.photo);
      break;
    case 'love':
      couple.setMode('dance', 4.5);
      showCaption(config.stationMessages.love);
      break;
    case 'stars':
      stations.spawnShootingStars();
      showCaption(config.stationMessages.stars);
      break;
    case 'lanterns':
      stations.spawnLanterns(st.x, st.z);
      showCaption(config.stationMessages.lanterns);
      break;
    case 'santa':
      santa.visible = true;
      santaAnim = 4.5;
      stations.spawnLotusShower(couple.group.position.x, couple.group.position.z, 22);
      showCaption(config.stationMessages.santa);
      break;
    case 'fireworks':
      stations.launchFireworks(st.x, st.z);
      audio.playCrackerSound();
      showCaption(config.stationMessages.fireworks);
      break;
    case 'museum':
      enterMuseum();
      break;
  }
}

function updateNamePill(which, pillEl) {
  if (!couple.group.visible) return;
  const worldPos = couple.getHeadWorldPosition(which, new THREE.Vector3());
  worldPos.project(camera);
  if (worldPos.z > 1) {
    pillEl.classList.remove('visible');
    return;
  }
  const x = (worldPos.x * 0.5 + 0.5) * window.innerWidth;
  const y = (-worldPos.y * 0.5 + 0.5) * window.innerHeight;
  pillEl.style.left = `${x}px`;
  pillEl.style.top = `${y}px`;
  pillEl.classList.add('visible');
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
let fpAccum = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  world.update(dt, elapsed);
  stations.update(dt, elapsed);

  if (!state.started) {
    camera.position.set(
      Math.sin(elapsed * 0.18) * 18,
      7.5,
      Math.cos(elapsed * 0.18) * 18 + 2
    );
    camera.lookAt(0, 3.5, 0);
    renderer.render(scene, camera);
    return;
  }

  if (state.cutscene) {
    entryTime += dt;
    const t = Math.min(entryTime / 3.2, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    bmwM5.group.position.set(
      THREE.MathUtils.lerp(0, 5.4, ease),
      0,
      THREE.MathUtils.lerp(48, 17.5, ease)
    );
    bmwM5.group.rotation.y = THREE.MathUtils.lerp(Math.PI, Math.PI - 0.35, ease);
    bmwM5.update(dt, (1 - t) * 18);

    camera.position.set(
      bmwM5.group.position.x - 5.5,
      3.2,
      bmwM5.group.position.z + 7.5
    );
    camera.lookAt(bmwM5.group.position.x, 1.0, bmwM5.group.position.z);

    if (t >= 1) {
      state.cutscene = false;
      couple.group.visible = true;
      couple.group.position.set(0, 0, 16);
      showCaption(`Here they are… ${config.partner} & ${config.sender}! ✨`, 3800);
    }
    renderer.render(scene, camera);
    return;
  }

  if (santaAnim > 0) {
    santaAnim -= dt;
    const p = 1 - santaAnim / 4.5;
    santa.position.set(14, 14 - Math.sin(p * Math.PI) * 10, 2 - (p - 0.5) * 16);
    if (Math.random() < dt * 8) {
      stations.spawnLotusShower(couple.group.position.x, couple.group.position.z, 2);
    }
    if (santaAnim <= 0) santa.visible = false;
  }

  let moveX = joyVec.x;
  let moveY = joyVec.y;
  if (keys.has('KeyW') || keys.has('w') || keys.has('ArrowUp')) moveY -= 1;
  if (keys.has('KeyS') || keys.has('s') || keys.has('ArrowDown')) moveY += 1;
  if (keys.has('KeyA') || keys.has('a') || keys.has('ArrowLeft')) moveX -= 1;
  if (keys.has('KeyD') || keys.has('d') || keys.has('ArrowRight')) moveX += 1;

  const mag = Math.hypot(moveX, moveY);
  let isMoving = false;
  if (mag > 0.08) {
    walkTarget = null;
    isMoving = true;
    const nx = moveX / Math.max(1, mag);
    const ny = moveY / Math.max(1, mag);
    const spd = speeds[state.speedLevel].val;

    const forward = new THREE.Vector3(-Math.sin(camYaw), 0, -Math.cos(camYaw));
    const right = new THREE.Vector3(Math.cos(camYaw), 0, -Math.sin(camYaw));
    const dir = new THREE.Vector3()
      .addScaledVector(right, nx)
      .addScaledVector(forward, -ny)
      .normalize();

    couple.group.position.addScaledVector(dir, spd * dt);
    couple.group.rotation.y = Math.atan2(dir.x, dir.z);
  } else if (walkTarget) {
    const toTarget = new THREE.Vector3(
      walkTarget.x - couple.group.position.x,
      0,
      walkTarget.z - couple.group.position.z
    );
    const distLeft = toTarget.length();
    if (distLeft > 0.35) {
      isMoving = true;
      toTarget.normalize();
      const spd = speeds[state.speedLevel].val;
      couple.group.position.addScaledVector(toTarget, Math.min(spd * dt, distLeft));
      couple.group.rotation.y = Math.atan2(toTarget.x, toTarget.z);
    } else {
      walkTarget = null;
    }
  }

  if (isMoving) {
    if (state.inMuseum) {
      couple.group.position.x = THREE.MathUtils.clamp(couple.group.position.x, 194.5, 205.5);
      couple.group.position.z = THREE.MathUtils.clamp(couple.group.position.z, -14.5, 15);
    } else {
      couple.group.position.x = THREE.MathUtils.clamp(couple.group.position.x, -42, 42);
      couple.group.position.z = THREE.MathUtils.clamp(couple.group.position.z, -35, 35);
      const spd = speeds[state.speedLevel].val;
      fpAccum += spd * dt;
      if (fpAccum > 0.85) {
        fpAccum = 0;
        world.spawnFootprint(couple.group.position.x, couple.group.position.z);
      }
    }
  }

  couple.update(dt, elapsed, isMoving);

  const target = couple.group.position;
  camera.position.set(
    target.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist,
    target.y + 1.8 + Math.sin(camPitch) * camDist,
    target.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist
  );
  camera.lookAt(target.x, target.y + 1.4, target.z);

  updateNamePill('A', pillA);
  updateNamePill('B', pillB);

  if (state.inMuseum) {
    // Show nearest photo frame caption inside Museum of Us
    let nearFrame = null;
    let bestD = 4.6;
    stations.frameMeta.forEach((fm, idx) => {
      const d = Math.hypot(target.x - fm.x, target.z - fm.z);
      if (d < bestD) {
        bestD = d;
        nearFrame = { idx, caption: fm.caption };
      }
    });
    if (nearFrame) {
      signPrompt.textContent = `🖼️ Memory #${nearFrame.idx + 1}: ${nearFrame.caption}`;
      signPrompt.classList.remove('hidden');
    } else {
      signPrompt.classList.add('hidden');
    }
  } else {
    let nearestUnvisited = null;
    let nearestDist = Infinity;
    let nearSign = null;

    stations.stationsDef.forEach((st) => {
      const d = Math.hypot(target.x - st.x, target.z - st.z);
      if (d < 2.2) {
        if (activeStation !== st.id) {
          activeStation = st.id;
          triggerStation(st);
        }
      } else if (activeStation === st.id && d > 2.8) {
        activeStation = null;
      }

      if (d < 4.5) nearSign = st.sign;

      if (!state.visited.has(st.id) && d < nearestDist) {
        nearestDist = d;
        nearestUnvisited = st;
      }
    });

    if (nearSign) {
      signPrompt.textContent = nearSign;
      signPrompt.classList.remove('hidden');
    } else {
      signPrompt.classList.add('hidden');
    }

    const guideTarget = nearestUnvisited || stations.stationsDef[0];
    const distM = Math.round(Math.hypot(target.x - guideTarget.x, target.z - guideTarget.z));
    gT.textContent = nearestUnvisited ? guideTarget.name : 'All 7 explored!';
    gDist.textContent = `${distM}m`;

    const worldAngle = Math.atan2(guideTarget.x - target.x, guideTarget.z - target.z);
    currentGuideAngle = worldAngle;
    const relAngle = worldAngle - camYaw + Math.PI;
    // Normalize signed angle to [-PI, PI] for clear directional text
    const signed = Math.atan2(Math.sin(-relAngle), Math.cos(-relAngle));
    const deg = (signed * 180) / Math.PI;
    gArr.style.transform = `rotate(${-relAngle}rad)`;

    const hex = `#${guideTarget.color.toString(16).padStart(6, '0')}`;
    gArr.style.color = hex;
    gArrWrap.style.borderColor = hex;

    if (!nearestUnvisited) {
      gHint.textContent = 'All 7 stops discovered! Explore freely';
    } else if (Math.abs(deg) < 28) {
      gHint.textContent = 'Walk straight ahead (W / ↑)';
    } else if (Math.abs(deg) > 145) {
      gHint.textContent = 'Behind you (S / ↓) · Tap to turn';
    } else if (deg > 0) {
      gHint.textContent = 'Head right (D / →) · Tap to face';
    } else {
      gHint.textContent = 'Head left (A / ←) · Tap to face';
    }
  }

  renderer.render(scene, camera);
}

animate();
