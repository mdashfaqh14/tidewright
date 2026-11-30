import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/instrument-sans";
import "@fontsource/vt323/400.css";
import "./lib/site-director/effects.css";
import { initSite, gsap, ScrollTrigger, SplitText, reducedMotion, soundscape, lockScroll } from "./lib/site-director/index.js";
import { imageParticles } from "./lib/site-director/image-particles.js";

/* ---------------------------------------------------------------------------
   Asset strategy C: the illustration is drawn in code (seeded, so it's always the same picture).
   Two SVG layers share one viewBox: the back layer (sky, stars, moon glow), then the glyph-moon canvas,
   then the front layer (clouds, sea, island, lighthouse) so clouds can pass in front of the moon.
--------------------------------------------------------------------------- */
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

function layout() {
  const a = innerWidth / innerHeight;
  if (a >= 1) return { vb: [0, 0, 1600, 1000], moon: { x: 1120, y: 300, r: 215 }, lx: 415 };
  // portrait: pull the lighthouse and moon together and crop around them
  const w = 600; // fixed, so mobile URL-bar resizes don't rebuild the scene; "slice" handles the rest
  return { vb: [640 - w / 2, 0, w, 1000], moon: { x: 690, y: 250, r: 150 }, lx: 520 };
}

function back({ vb, moon }) {
  const r = rng(7);
  let stars = "";
  for (let i = 0; i < 170; i++) {
    const x = r() * 1600, y = r() * 600, s = r() ** 3 * 1.8 + 0.4;
    stars += `<circle class="star" style="--d:${(r() * 4).toFixed(2)}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s.toFixed(2)}" fill="#efe4c8" opacity="${(0.25 + r() * 0.6).toFixed(2)}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#040910"/><stop offset=".42" stop-color="#0a1826"/>
      <stop offset=".6" stop-color="#16303d"/><stop offset=".66" stop-color="#2a4a50"/>
    </linearGradient>
    <radialGradient id="mglow"><stop offset="0" stop-color="#f3dfae" stop-opacity=".12"/><stop offset=".35" stop-color="#e9c98a" stop-opacity=".05"/><stop offset="1" stop-color="#e9c98a" stop-opacity="0"/></radialGradient>
  </defs>
  <rect x="-2000" width="5600" height="1000" fill="url(#sky)"/>
  <g>${stars}</g>
  <radialGradient id="mface" cx=".42" cy=".4"><stop offset="0" stop-color="#e9dfc4" stop-opacity=".2"/><stop offset=".7" stop-color="#c9bfa5" stop-opacity=".1"/><stop offset="1" stop-color="#c9bfa5" stop-opacity=".04"/></radialGradient>
  <circle id="moon-slot" cx="${moon.x}" cy="${moon.y}" r="${moon.r}" fill="none"/>
</svg>`;
}

function front({ vb, moon, lx }) {
  const r = rng(21);
  const dx = lx - 415;
  // moon reflection: short glints that narrow towards the horizon
  let glints = "";
  for (let i = 0; i < 34; i++) {
    const y = 668 + i * 9 + r() * 4, w = (18 + i * 5) * (0.5 + r() * 0.9);
    glints += `<rect class="glint" style="--d:${(r() * 3).toFixed(2)}s" x="${(moon.x - w / 2 + (r() - 0.5) * (30 + i * 4)).toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${(1.4 + i * 0.09).toFixed(2)}" rx="1" fill="#f3dfae" opacity="${((0.75 - i * 0.017) * 0.3).toFixed(2)}"/>`;
  }
  let swell = "";
  for (let i = 0; i < 16; i++) {
    const y = 680 + i * 20 + r() * 8, x = r() * 1600, w = 60 + r() * 220;
    swell += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="1.2" fill="#9fc0c4" opacity="${(0.05 + r() * 0.08).toFixed(2)}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173540"/><stop offset=".35" stop-color="#0d2029"/><stop offset="1" stop-color="#050c12"/></linearGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffd48a" stop-opacity=".55"/><stop offset=".55" stop-color="#ffd48a" stop-opacity=".1"/><stop offset="1" stop-color="#ffd48a" stop-opacity="0"/></linearGradient>
    <radialGradient id="lamp"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".9"/><stop offset=".3" stop-color="#ffb04a" stop-opacity=".35"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>
    <filter id="soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
  </defs>
  <g class="clouds" filter="url(#soft)" opacity=".75">
    <ellipse class="cloud" cx="${moon.x - 120}" cy="${moon.y + 120}" rx="260" ry="16" fill="#1a3040"/>
    <ellipse class="cloud cloud--b" cx="${moon.x + 160}" cy="${moon.y + 60}" rx="200" ry="11" fill="#22394a"/>
    <ellipse class="cloud" cx="${moon.x - 380}" cy="${moon.y - 40}" rx="180" ry="9" fill="#132634"/>
  </g>
  <path d="M-2000 662 L320 662 C420 650 520 646 640 654 C720 640 820 642 900 655 L3600 662 Z" fill="#0f232d"/>
  <path d="M1250 662 C1300 648 1360 640 1420 646 C1470 638 1530 642 1580 656 L1700 662 Z" fill="#0c1d26"/>
  <rect x="-2000" y="660" width="5600" height="340" fill="url(#sea)"/>
  <g>${swell}</g>
  <g>${glints}</g>
  <g transform="translate(${dx} 0)">
    <polygon class="beam" points="432,322 2400,440 2400,820 432,338" fill="url(#beam)"/>
    <path d="M-600 1000 L-600 700 C40 690 120 650 200 632 L262 602 C300 590 330 562 360 556 L470 556 C500 560 522 586 560 600 C622 622 682 652 762 692 C822 722 862 770 900 1000 Z" fill="#04090e"/>
    <path d="M200 632 L262 602 C300 590 330 562 360 556 L380 556 C340 580 300 600 250 625 Z" fill="#0b1820"/>
    <rect x="452" y="520" width="70" height="36" fill="#0a141b"/><polygon points="448,520 487,500 526,520" fill="#060d12"/>
    <rect class="window" x="470" y="532" width="10" height="12" fill="#ffb04a"/>
    <polygon points="385,556 445,556 432,360 398,360" fill="#d8cfb6"/>
    <polygon points="415,556 445,556 432,360 415,360" fill="#a99f86"/>
    <polygon points="389,500 441,500 438,470 392,470" fill="#7a2e22"/>
    <polygon points="394,420 436,420 434,392 396,392" fill="#7a2e22"/>
    <rect x="388" y="350" width="54" height="10" fill="#0a1218"/>
    <circle class="lampglow" cx="415" cy="330" r="80" fill="url(#lamp)"/>
    <rect x="399" y="312" width="32" height="38" fill="#ffc76a"/>
    <path d="M407 312 V350 M415 312 V350 M423 312 V350" stroke="#7a4a18" stroke-width="1.5"/>
    <path d="M393 313 L437 313 Q430 290 415 286 Q400 290 393 313 Z" fill="#0a1218"/>
    <rect x="414" y="276" width="2" height="12" fill="#0a1218"/>
  </g>
  <path class="wave" d="M-800 940 C-600 915 -400 960 -200 935 C0 910 200 958 400 932 C600 906 800 955 1000 930 C1200 905 1400 956 1600 930 C1800 905 2000 955 2200 930 L2200 1000 L-800 1000 Z" fill="#030709"/>
</svg>`;
}

// cloud geometry (fractions of the picture's size), set by render(): where the base sits and how tall it is
const cloudGeom = { baseFrac: 0.23, SQ: 0.62, topFrac: 0.025 };
// the rain cloud: overlapping puffs with a flat, darker base, lit from above (drawn into the top ~45%
// of a square, so the canvas below it is free for the rain)
const moonSource = (ctx, w, h) => {
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h);
  // three big domes with notches between them, plus small shoulder puffs: reads as a cumulus
  const puffs = [[0.12, 0.31, 0.06], [0.2, 0.275, 0.07], [0.3, 0.225, 0.105], [0.52, 0.175, 0.125], [0.73, 0.225, 0.1], [0.84, 0.28, 0.065], [0.41, 0.29, 0.07], [0.63, 0.29, 0.07]];
  // compact: the whole cloud is squashed to 62% height around its base and lifted to the top of the
  // canvas, so it sits in the clear band between the navigation and the lamp beam
  const base = cloudGeom.baseFrac * h, SQ = cloudGeom.SQ;
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const m = cv.getContext("2d");
  m.setTransform(1, 0, 0, SQ, 0, base - 0.38 * h * SQ); // y' = y*SQ + (base - 0.38h*SQ): the base stays put, the top grows
  m.fillStyle = "#fff";
  for (const [x, y, r] of puffs) { m.beginPath(); m.arc(x * w, y * h, r * w, 0, 7); m.fill(); }
  m.beginPath(); m.roundRect(0.08 * w, 0.27 * h, 0.84 * w, 0.38 * h - 0.27 * h, 0.05 * w); m.fill(); // the body between the puffs
  m.globalCompositeOperation = "destination-out"; m.fillRect(0, 0.38 * h, w, h * 2); // flat underside
  m.globalCompositeOperation = "source-in";
  const g = m.createLinearGradient(0, 0.04 * h, 0, 0.38 * h);
  g.addColorStop(0, "#f6f3ea"); g.addColorStop(0.55, "#b9bcbd"); g.addColorStop(1, "#5f6467"); // heavy with rain at the base
  m.fillStyle = g; m.fillRect(0, 0, w, h * 2);
  m.globalCompositeOperation = "source-atop";
  for (const [x, y, r] of puffs) { // each puff catches light on its upper edge
    const hl = m.createRadialGradient(x * w - r * w * 0.3, y * h - r * w * 0.4, 0, x * w, y * h, r * w);
    hl.addColorStop(0, "rgba(255,255,255,.7)"); hl.addColorStop(1, "rgba(255,255,255,0)");
    m.fillStyle = hl; m.fillRect(0, 0, w, h * 2);
    const sh = m.createRadialGradient(x * w, y * h + r * w * 0.7, 0, x * w, y * h + r * w * 0.7, r * w * 0.9);
    sh.addColorStop(0, "rgba(0,0,0,.6)"); sh.addColorStop(1, "rgba(0,0,0,0)");
    m.fillStyle = sh; m.fillRect(0, 0, w, h * 2);
  }
  ctx.drawImage(cv, 0, 0);
};

/* ---------- scene build + moon placement ---------- */
const moonCanvas = document.getElementById("moon");
let lastKey = "";

function render() {
  const L = layout();
  const key = L.vb.join(",");
  if (key !== lastKey) {
    lastKey = key;
    document.getElementById("scene-back").outerHTML = back(L).replace("<svg ", '<svg class="scene__back" id="scene-back" ');
    document.getElementById("scene-front").outerHTML = front(L).replace("<svg ", '<svg class="scene__front" id="scene-front" ');
  }
  const hero = document.querySelector(".hero").getBoundingClientRect();
  // the moon canvas is bigger than the moon itself (fit 0.62), so scattered dots can fly out and drift back
  // the cloud canvas: wider than the old moon, from just above it down to the bottom of the hero,
  // so the rain has somewhere to fall
  const slot = document.querySelector("#moon-slot").getBoundingClientRect();
  const portrait = innerWidth < innerHeight;
  const nav = document.querySelector(".nav").getBoundingClientRect();
  const wide = portrait ? hero.width * 0.86 : slot.width * 1.6; // compact
  // The base stays where it was; the top grows upward by half of the gap that used to separate the
  // cloud from the navigation. The canvas starts just under the navigation to make room.
  const gap0 = portrait ? 18 : 26, size = wide * 0.96;
  const oldBase = gap0 + 0.23 * size, oldTop = gap0 + (0.23 - 0.33 * 0.62) * size, newTop = oldTop / 2;
  const top = nav.bottom - hero.top + 4;
  cloudGeom.baseFrac = (oldBase - 4) / size; cloudGeom.topFrac = (newTop - 4) / size;
  cloudGeom.SQ = (cloudGeom.baseFrac - cloudGeom.topFrac) / 0.33;
  const cx = portrait ? hero.width / 2 : slot.left - hero.left + slot.width / 2;
  Object.assign(moonCanvas.style, {
    left: `${cx - wide / 2}px`, top: `${top}px`,
    // the rain falls only as far as the horizon (where it meets the sea)
    width: `${wide}px`, height: `${Math.max(120, slot.top - hero.top + (660 - (L.moon.y - L.moon.r)) * (slot.height / (2 * L.moon.r)) - top)}px`,
  });
}
render();
let sceneTweens = [];
function animateScene() {
  sceneTweens.forEach((t) => t.kill());
  sceneTweens = [
    gsap.to(".lampglow", { opacity: 0.55, duration: 1.8, ease: "sine.inOut", yoyo: true, repeat: -1 }),
  ];
}
addEventListener("resize", () => {
  const before = lastKey;
  render();
  if (lastKey !== before && !reducedMotion()) animateScene();
});

/* ---------- sound: one engine, one scale (D major pentatonic), one tempo grid, one echo ----------
   The lamp lights ring glass bells (high), the moon hums like a singing bowl (low). Both snap to the
   same 66 BPM sixteenth-note grid and share the delay + reverb, so together they always sound in time. */
const sound = soundscape({ bpm: 66, root: 62, scale: [0, 2, 4, 7, 9] });

/* ---------- the lamp beam, written in tiny letters, follows the cursor ----------
   Built like the temple-gate particles: the beam is a cone filled with rows of tiny characters
   (the moon's own text, reading outward along the light), ~8px apart, brightest at the lantern and
   fading with distance and towards the edges. A slow brightness wave travels outward so the light
   seems to flow.
   Motion model:
   - The beam's angle is a critically damped spring ("smooth damp"): it accelerates gently, never
     overshoots, settles softly. It follows the cursor on a quick spring (0.38 s); after the cursor
     has been still for 1 s it glides home on a slower one (1.1 s).
   - Each slice of the beam (by distance from the lamp) turns with a lag that grows with distance,
     so the light bends like a ribbon while it swings.
   - Touch: letters under a moving cursor let go and fall like the gate's letters, fading as they
     drop, then quietly re-form in the beam. With sound on, they ring a bell. */
// HOME: at rest the beam points slightly up into the rain cloud, clear of the headline below it
const BEAM_CENTER = 8.6, BEAM_HALF = 5.4, HOME = -14.1, STEP = 10, ROW = 10, GLOW = 1.5;
const JP_FONT = "'Hiragino Sans', 'Yu Gothic', 'YuGothic', 'Meiryo', 'Noto Sans JP', 'Noto Sans CJK JP', sans-serif";
const beamCanvas = document.getElementById("beam-motes");
const bctx = beamCanvas.getContext("2d");
let beamReveal = reducedMotion() ? 1 : 0; // 0..1: how far along the beam the light has travelled (the opening draws it out)
const beam = { rot: HOME, vel: 0, target: HOME, lastMove: -1e9, ox: 0, oy: 0, len: 2000, glow: 0.2, glowVel: 0 };
const TEXT = [...document.getElementById("moon").dataset.glyphs];
let bW = 0, bH = 0, bdpr = 1, cols = [], glyphs = [], atlas = null, cs = 0;
const LV = 7;
const rnd = Math.random;
function smoothDamp(cur, target, state, key, smoothTime, dt) {
  const omega = 2 / smoothTime, x = omega * dt, exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const change = cur - target, temp = (state[key] + omega * change) * dt;
  state[key] = (state[key] - omega * temp) * exp;
  return target + (change + temp) * exp;
}
function buildAtlas() {
  const fs = 9;
  cs = Math.ceil(fs * 1.9 * bdpr); // room for the glow halo
  const chars = [...new Set(TEXT.filter((c) => c !== " "))];
  const cv = document.createElement("canvas"); cv.width = cs * chars.length; cv.height = cs * LV;
  const g = cv.getContext("2d");
  g.font = `${fs * bdpr}px ${JP_FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
  // pale cream far from the lamp → warm amber at the lantern
  const far = [243, 234, 211], near = [255, 186, 96];
  for (let l = 0; l < LV; l++) {
    const t = l / (LV - 1), c = far.map((v, i) => Math.round(v + (near[i] - v) * t));
    g.fillStyle = `rgb(${c})`;
    g.shadowColor = `rgba(${c},${Math.min(1, 0.55 * GLOW)})`; g.shadowBlur = fs * bdpr * 0.45 * GLOW; // soft glow
    chars.forEach((ch, i) => g.fillText(ch, i * cs + cs / 2, l * cs + cs / 2));
  }
  atlas = { cv, map: new Map(chars.map((c, i) => [c, i])) };
}
function sizeBeam() {
  bdpr = Math.min(devicePixelRatio || 1, 2);
  const r = beamCanvas.getBoundingClientRect(); bW = r.width; bH = r.height;
  beamCanvas.width = Math.round(bW * bdpr); beamCanvas.height = Math.round(bH * bdpr);
  const lamp = document.querySelector(".lampglow").getBoundingClientRect();
  beam.ox = lamp.left - r.left + lamp.width * 0.6; beam.oy = lamp.top - r.top + lamp.height / 2;
  beam.len = Math.hypot(bW, bH) * 1.05;
  buildAtlas();
  // lay the cone out: slices along the beam, rows across it; text runs outward along each row
  cols = []; glyphs = [];
  const tanH = Math.tan((BEAM_HALF * Math.PI) / 180);
  const rowsMax = Math.ceil((beam.len * tanH + 10) / ROW);
  const rowText = Array.from({ length: rowsMax * 2 + 1 }, (_, k) => (k * 37) % TEXT.length);
  for (let d = 14, c = 0; d < beam.len; d += STEP, c++) {
    cols.push({ d, a: beam.rot, cos: 1, sin: 0 });
    const halfW = 6 + d * tanH;
    for (let k = -rowsMax; k <= rowsMax; k++) {
      const w = k * ROW + (c % 2 ? ROW / 2 : 0) * 0.0;
      if (Math.abs(w) > halfW) continue;
      const ch = TEXT[(rowText[k + rowsMax] + c) % TEXT.length];
      if (ch === " ") continue; // word gaps, like a page
      glyphs.push({ c, d, w, e: Math.abs(w) / halfW, gi: atlas.map.get(ch) ?? 0, ph: rnd() * 6.28, st: 0, x: 0, y: 0, vx: 0, vy: 0, fade: 1, until: 0 });
    }
  }
}
const angleTo = (x, y) => (Math.atan2(y - beam.oy, x - beam.ox) * 180) / Math.PI;
const wrapTo = (from, to) => from + ((((to - from) % 360) + 540) % 360) - 180;
// angles measured with the cut at "straight up" (-90°), so a swing from one side of the lighthouse to the
// other always goes down through the sea, never up through the sky above the cloud
const cutUp = (x) => ((((x + 90) % 360) + 360) % 360) - 90;
const safeTarget = (centre) => beam.rot + (cutUp(centre) - cutUp(beam.rot + BEAM_CENTER));
addEventListener("pointermove", (e) => {
  const r = beamCanvas.getBoundingClientRect();
  if (e.clientY > r.bottom || e.clientY < r.top) return;
  // never let the light rise above the line where the cloud starts: the beam's upper edge may climb
  // at most to the cloud-top line by the time it reaches the edge of the screen, on either side
  let a = angleTo(e.clientX - r.left, e.clientY - r.top);
  const mc = moonCanvas.getBoundingClientRect();
  const topY = mc.top - r.top + cloudGeom.topFrac * mc.width * 0.96;
  const rad = (a * Math.PI) / 180;
  let right = Math.cos(rad) >= 0;
  // right above the lamp the side is ambiguous: keep the side the beam is already on (no sudden swings)
  const px = e.clientX - r.left, py = e.clientY - r.top;
  if (Math.abs(px - beam.ox) < 70 && py < beam.oy) right = Math.cos(((beam.rot + BEAM_CENTER) * Math.PI) / 180) >= 0;
  const reach = right ? bW - beam.ox : beam.ox; // distance to the screen edge in that direction
  const maxElev = (Math.atan2(beam.oy - topY, Math.max(1, reach)) * 180) / Math.PI - BEAM_HALF;
  const elev = (Math.atan2(-Math.sin(rad), Math.abs(Math.cos(rad))) * 180) / Math.PI;
  if (elev > maxElev) a = right ? -maxElev : maxElev - 180;
  beam.target = safeTarget(a);
  beam.lastMove = performance.now();
  beam.px = e.clientX - r.left; beam.py = e.clientY - r.top;
}, { passive: true });

function drawBeam(dt, now) {
  const t = now / 1000, step = Math.max(dt, 1e-4);
  const idle = now - beam.lastMove > 1000;
  if (idle) beam.target = safeTarget(HOME + BEAM_CENTER + Math.sin(t * 0.4) * 0.8);
  beam.rot = smoothDamp(beam.rot, beam.target, beam, "vel", idle ? 1.1 : 0.38, step);
  // the solid beam is hidden: the light is only the letters, on a transparent background
  gsap.set(".beam", { rotation: beam.rot, svgOrigin: "432 330", opacity: 0 });
  // each slice turns with a lag that grows with distance (the ribbon bend)
  for (const col of cols) {
    col.a += (wrapTo(col.a, beam.rot) - col.a) * (1 - Math.exp(-step * (9 / (1 + col.d / 280))));
    const ang = ((col.a + BEAM_CENTER) * Math.PI) / 180;
    col.cos = Math.cos(ang); col.sin = Math.sin(ang);
  }
  const moving = now - beam.lastMove < 90;
  const R2 = 26 * 26;
  let rang = 0;
  const c = bctx;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, beamCanvas.width, beamCanvas.height);
  c.globalCompositeOperation = "lighter";
  const half = cs / 2;
  for (const g of glyphs) {
    const col = cols[g.c];
    if (g.st === 0 || g.st === 2) {
      g.x = beam.ox + col.cos * g.d - col.sin * g.w;
      g.y = beam.oy + col.sin * g.d + col.cos * g.w;
      if (g.st === 2) { g.fade = Math.min(1, g.fade + step * 1.4); if (g.fade >= 1) g.st = 0; }
      // let go: letters under a moving cursor fall out of the light
      if (moving && beam.px !== undefined) {
        const dx = g.x - beam.px, dy = g.y - beam.py;
        if (dx * dx + dy * dy < R2 && rnd() < 0.5) {
          g.st = 1; g.vx = (rnd() - 0.5) * 0.6; g.vy = rnd() * 0.8; g.fade = 1; g.until = now + 900 + rnd() * 700; rang++;
        }
      }
    } else {
      g.vy += 0.38 * step * 60; // gravity (per 60fps frame)
      g.x += g.vx * step * 60; g.y += g.vy * step * 60;
      g.fade = Math.max(0, g.fade - step * 0.9);
      if (now > g.until) { g.st = 2; g.fade = 0; }
    }
    if (g.x < -20 || g.y < -20 || g.x > bW + 20 || g.y > bH + 20) continue;
    const reach = beamReveal * beam.len - g.d; // the light hasn't reached this far yet
    if (reach <= 0) continue;
    // light: falls off along the beam and to the edges; a brightness wave flows outward
    const along = Math.max(0, 1 - g.d / beam.len) ** 0.85;
    const edge = 1 - g.e * g.e * 0.85;
    const wave = 0.72 + 0.28 * Math.sin(g.d * 0.022 - t * 2.2 + g.ph * 0.15);
    const tw = 0.85 + 0.15 * Math.sin(t * 2 + g.ph);
    let a = (0.1 + 0.9 * along * edge) * wave * tw * g.fade * Math.min(1, reach / 140);
    if (g.st === 1) a = Math.max(a, 0.55 * g.fade);
    if (a < 0.025) continue;
    const lv = g.st === 1 ? LV - 1 : Math.min(LV - 1, Math.round(along * along * (LV - 1)));
    c.globalAlpha = Math.min(1, a * GLOW); // 50% brighter
    c.drawImage(atlas.cv, g.gi * cs, lv * cs, cs, cs, Math.round(g.x * bdpr - half), Math.round(g.y * bdpr - half), cs, cs);
  }
  c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
  if (rang) {
    const near = Math.max(0, 1 - Math.hypot(beam.px - beam.ox, beam.py - beam.oy) / beam.len);
    sound.play("bell", Math.round(near * 9), { octave: 1, velocity: Math.min(0.85, 0.3 + rang / 12), grid: 2, minGap: 2 });
  }
}
sizeBeam();
document.fonts.load(`10px ${JP_FONT}`, "灯").then(() => buildAtlas()); // redraw once the Japanese font is ready
addEventListener("resize", () => requestAnimationFrame(sizeBeam));
let beamLast = performance.now(), beamOn = true;
new IntersectionObserver(([e]) => (beamOn = e.isIntersecting)).observe(beamCanvas);
if (!reducedMotion()) {
  gsap.ticker.add(() => {
    const now = performance.now(), dt = Math.min(0.05, (now - beamLast) / 1000); beamLast = now;
    if (beamOn && !document.hidden) drawBeam(dt, now);
  });
} else { drawBeam(0, 0); }

let cloud = null;
function startCloud() {
  // created after the opening, so the characters visibly gather into the cloud; the rain starts once it has formed
  cloud = imageParticles(moonCanvas, {
  rain: 0,
  source: moonSource,
  radius: 40,
  onStir({ nx, energy }) {
    // letters pour where you touch: left-to-right walks up the scale, one slow bowl note per beat at most
    const degree = Math.round(gsap.utils.clamp(0.19, 0.81, nx) * 8 - 1.5);
    sound.play("bowl", degree, { octave: -1, velocity: Math.min(0.9, 0.35 + energy / 25), grid: 2, minGap: 4 });
  },
  });
  gsap.delayedCall(reducedMotion() ? 0 : 1.8, () => cloud.setRain(150));
}

/* ---------- season paintings: layered, hazy, grained (asset strategy C) ---------- */
const PAL = {
  spring: { sky: ["#86aab8", "#e9c9a6", "#f6e2c2"], sun: "#fff3d6", glow: "#ffd9a0", sea: ["#8aa6a4", "#3d5c60"], isl: ["#c3bba6", "#93a09a", "#5f716c"], fg: "#1f2b29", lamp: false },
  storm: { sky: ["#1c272d", "#3b4b52", "#6f7f80"], sun: "#c9d3d0", glow: "#9fb0b0", sea: ["#2b3f45", "#0c161a"], isl: ["#5a6b6f", "#3d4d52", "#26343a"], fg: "#080e11", lamp: true },
  winter: { sky: ["#040912", "#0c2031", "#1f4254"], sun: "#f3ead3", glow: "#d9e6e2", sea: ["#143040", "#04090e"], isl: ["#284252", "#1a3040", "#0f1f2a"], fg: "#03070a", lamp: true },
};
function ridge(r, y0, amp, seed, w = 1200) {
  // a soft, natural island silhouette from summed sines
  const a = [r() * 6, r() * 6, r() * 6];
  let d = `M-20 820 L-20 ${y0}`;
  for (let x = -20; x <= w + 20; x += 20) {
    const y = y0 - amp * Math.max(0, Math.sin(x * 0.004 + a[0]) * 0.6 + Math.sin(x * 0.011 + a[1]) * 0.3 + Math.sin(x * 0.031 + a[2]) * 0.1 + seed);
    d += ` L${x} ${y.toFixed(1)}`;
  }
  return d + ` L${w + 20} 820 Z`;
}
function painting(kind, i) {
  const P = PAL[kind], r = rng(90 + i * 17), id = `p${i}`;
  const sunX = kind === "spring" ? 360 : kind === "storm" ? 840 : 880, sunY = kind === "spring" ? 430 : kind === "storm" ? 250 : 200;
  const horizon = 500;
  let extra = "";
  if (kind === "winter") {
    for (let k = 0; k < 160; k++) extra += `<circle cx="${(r() * 1200).toFixed(0)}" cy="${(r() * 430).toFixed(0)}" r="${(r() ** 3 * 1.6 + 0.3).toFixed(2)}" fill="#fff" opacity="${(0.25 + r() * 0.6).toFixed(2)}"/>`;
    extra += `<g filter="url(#${id}b30)" opacity=".55"><path d="M-50 210 C200 120 420 260 640 170 S1000 90 1260 160 L1260 240 C1000 170 820 260 640 250 S240 220 -50 290 Z" fill="#53d1ad"/><path d="M100 150 C320 80 520 190 760 120 S1050 60 1260 110 L1260 150 C1040 110 820 190 640 180 S300 140 100 200 Z" fill="#3e8fc4" opacity=".7"/></g>`;
  }
  if (kind === "storm") {
    extra += `<g filter="url(#${id}b30)">` + Array.from({ length: 9 }, () => `<ellipse cx="${(r() * 1300 - 50).toFixed(0)}" cy="${(40 + r() * 260).toFixed(0)}" rx="${(180 + r() * 260).toFixed(0)}" ry="${(40 + r() * 60).toFixed(0)}" fill="#0f181d" opacity="${(0.5 + r() * 0.4).toFixed(2)}"/>`).join("") + `</g>`;
  }
  if (kind === "spring") {
    for (let k = 0; k < 7; k++) { const x = 560 + r() * 420, y = 170 + r() * 160, s = 6 + r() * 7; extra += `<path d="M${x - s} ${y} Q${x - s / 2} ${y - s * 0.6} ${x} ${y} Q${x + s / 2} ${y - s * 0.6} ${x + s} ${y}" stroke="#3b4544" stroke-width="1.6" fill="none" opacity=".7"/>`; }
  }
  let glints = "";
  for (let k = 0; k < 30; k++) {
    const y = horizon + 6 + k * 9 + r() * 4, w = (24 + k * 6) * (0.4 + r() * 0.9);
    glints += `<rect x="${(sunX - w / 2 + (r() - 0.5) * (20 + k * 5)).toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${(1.2 + k * 0.08).toFixed(1)}" fill="${P.sun}" opacity="${(0.6 - k * 0.017).toFixed(2)}"/>`;
  }
  let swell = "";
  for (let k = 0; k < 26; k++) swell += `<rect x="${(r() * 1200).toFixed(0)}" y="${(horizon + 10 + r() * 300).toFixed(0)}" width="${(40 + r() * 200).toFixed(0)}" height="1.2" fill="#fff" opacity="${(0.04 + r() * 0.07).toFixed(2)}"/>`;
  let weather = "";
  if (kind === "storm") for (let k = 0; k < 220; k++) { const x = r() * 1300, y = r() * 800; weather += `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x - 10).toFixed(0)}" y2="${(y + 30).toFixed(0)}" stroke="#dfe7e7" stroke-width="1" opacity="${(0.08 + r() * 0.16).toFixed(2)}"/>`; }
  if (kind === "winter") for (let k = 0; k < 120; k++) weather += `<circle cx="${(r() * 1200).toFixed(0)}" cy="${(r() * 800).toFixed(0)}" r="${(0.8 + r() * 2.2).toFixed(1)}" fill="#fff" opacity="${(0.3 + r() * 0.5).toFixed(2)}"/>`;
  const lx = 930, ly = horizon - 70;
  const tower = `<g><path d="M${lx - 9} ${ly + 60} L${lx + 9} ${ly + 60} L${lx + 6} ${ly} L${lx - 6} ${ly} Z" fill="${P.isl[2]}"/><rect x="${lx - 8}" y="${ly - 12}" width="16" height="12" fill="${P.lamp ? "#ffcf7a" : P.isl[2]}"/><path d="M${lx - 9} ${ly - 12} L${lx + 9} ${ly - 12} L${lx} ${ly - 22} Z" fill="${P.isl[2]}"/>
    ${P.lamp ? `<circle cx="${lx}" cy="${ly - 6}" r="38" fill="url(#${id}lamp)"/><polygon points="${lx},${ly - 9} -200,${ly - 70} -200,${ly + 40}" fill="url(#${id}beam)" opacity=".55"/>` : ""}</g>`;
  return `<svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sky[0]}"/><stop offset=".55" stop-color="${P.sky[1]}"/><stop offset=".64" stop-color="${P.sky[2]}"/></linearGradient>
    <linearGradient id="${id}sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sea[0]}"/><stop offset="1" stop-color="${P.sea[1]}"/></linearGradient>
    <radialGradient id="${id}glow"><stop offset="0" stop-color="${P.glow}" stop-opacity=".75"/><stop offset=".4" stop-color="${P.glow}" stop-opacity=".22"/><stop offset="1" stop-color="${P.glow}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}lamp"><stop offset="0" stop-color="#ffd18a" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb04a" stop-opacity=".35"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}beam" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#ffd48a" stop-opacity=".6"/><stop offset="1" stop-color="#ffd48a" stop-opacity="0"/></linearGradient>
    <filter id="${id}b30" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="30"/></filter>
    <filter id="${id}b8" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="${id}grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${i + 3}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0"/></filter>
  </defs>
  <rect width="1200" height="800" fill="url(#${id}sky)"/>
  ${extra}
  <circle cx="${sunX}" cy="${sunY}" r="330" fill="url(#${id}glow)"/>
  <circle cx="${sunX}" cy="${sunY}" r="${kind === "spring" ? 62 : 46}" fill="${P.sun}" opacity="${kind === "storm" ? 0.35 : 0.95}"/>
  <path d="${ridge(r, horizon - 8, 46, -0.2)}" fill="${P.isl[0]}"/>
  <rect x="-20" y="${horizon - 40}" width="1240" height="60" fill="${P.sky[2]}" opacity=".35" filter="url(#${id}b8)"/>
  <path d="${ridge(r, horizon - 2, 70, -0.35)}" fill="${P.isl[1]}"/>
  <rect y="${horizon}" width="1200" height="320" fill="url(#${id}sea)"/>
  <g>${swell}</g><g>${glints}</g>
  <path d="M760 ${horizon + 4} C820 ${horizon - 40} 880 ${horizon - 60} 930 ${horizon - 10} C980 ${horizon - 40} 1040 ${horizon - 30} 1120 ${horizon + 4} Z" fill="${P.isl[2]}"/>
  ${tower}
  <path d="M-40 820 L-40 640 C80 610 190 600 300 640 C380 670 420 720 470 820 Z" fill="${P.fg}"/>
  <path d="M1240 820 L1240 690 C1150 670 1080 700 1040 740 C1010 770 1000 800 990 820 Z" fill="${P.fg}"/>
  <g>${weather}</g>
  <rect width="1200" height="800" filter="url(#${id}grain)" opacity=".12" style="mix-blend-mode:overlay"/>
</svg>`;
}
document.querySelectorAll("[data-art]").forEach((el, i) => (el.innerHTML = painting(el.dataset.art, i)));

/* ---------- scroll-filled statements: words light up as you read ---------- */
function initFill() {
  document.querySelectorAll("[data-fill]").forEach((el) => {
    const split = SplitText.create(el, { type: "words", wordsClass: "fw" });
    gsap.to(split.words, {
      opacity: 1, stagger: 0.12, ease: "none",
      scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 42%", scrub: true },
    });
  });
}

/* ---------- seasons: a pinned horizontal gallery with parallax inside each painting ---------- */
function initSeasons() {
  const mm = gsap.matchMedia();
  mm.add("(min-width: 861px)", () => {
    const track = document.getElementById("season-track");
    const n = document.getElementById("season-n");
    const panels = [...track.children];
    const dist = () => track.scrollWidth - innerWidth;
    const tween = gsap.to(track, {
      x: () => -dist(), ease: "none",
      scrollTrigger: {
        trigger: ".seasons", start: "top top", end: () => "+=" + dist() * 1.1, pin: true, scrub: 0.9, invalidateOnRefresh: true,
        onUpdate: (st) => (n.textContent = "0" + Math.min(3, 1 + Math.round(st.progress * 2))),
      },
    });
    panels.forEach((p) => {
      gsap.fromTo(p.querySelector(".panel__art"), { xPercent: 5 }, { xPercent: -5, ease: "none", scrollTrigger: { trigger: p, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
      gsap.from(p.querySelector(".panel__cap"), { y: 40, autoAlpha: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: p, containerAnimation: tween, start: "left 65%", toggleActions: "play none none reverse" } });
    });
  });
}

/* ---------- opening: name → lamp lit → the dark opens from the lighthouse ---------- */
function runLoader() {
  const loader = document.getElementById("loader");
  if (reducedMotion() || !loader) { document.documentElement.classList.add("sd-loaded"); return Promise.resolve(); }
  lockScroll(true);
  const num = document.getElementById("loader-n"), lampDot = loader.querySelector(".loader__lamp");
  const mark = SplitText.create(".loader__mark", { type: "chars", mask: "chars" });
  const o = { v: 0 };
  return new Promise((done) => {
    const finish = () => { document.documentElement.classList.add("sd-loaded"); lockScroll(false); done(); };
    const tl = gsap.timeline({ onComplete: finish });
    loader.addEventListener("click", () => tl.timeScale(4)); // impatient? click to hurry the opening
    tl.from(mark.chars, { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.045 })
      .from([".loader__bar", ".loader__text"], { autoAlpha: 0, y: 8, duration: 0.6, ease: "power2.out", stagger: 0.08 }, 0.35)
      .to(o, { v: 100, duration: 1.5, ease: "power2.inOut", onUpdate: () => (num.textContent = String(Math.round(o.v)).padStart(3, "0")) }, 0.5)
      .to("#loader-bar", { scaleX: 1, duration: 1.5, ease: "power2.inOut" }, 0.5)
      // the name lifts away, a spark gathers in the middle and travels to the lighthouse lamp
      .to(mark.chars, { yPercent: -110, duration: 0.7, ease: "power3.in", stagger: 0.025 }, 2.05)
      .to([".loader__bar", ".loader__text"], { autoAlpha: 0, duration: 0.4 }, 2.1)
      .add(() => {
        const lamp = document.querySelector(".lampglow").getBoundingClientRect();
        const x = lamp.left + lamp.width / 2, y = lamp.top + lamp.height / 2;
        gsap.set(lampDot, { x: innerWidth / 2, y: innerHeight / 2, scale: 0.4, opacity: 0 });
        gsap.timeline()
          .to(lampDot, { opacity: 1, scale: 1, duration: 0.35, ease: "power2.out" })
          .to(lampDot, { x, y, duration: 0.9, ease: "power3.inOut" })
          .to(lampDot, { scale: 2.6, duration: 0.35, ease: "power2.out" }, "-=0.15")
          .add(() => {
            // the dark opens outward from the lamp, with a soft edge
            loader.style.setProperty("--r", "0px");
            loader.style.webkitMaskImage = loader.style.maskImage = `radial-gradient(circle at ${x}px ${y}px, transparent var(--r), #000 calc(var(--r) + 180px))`;
            gsap.to(lampDot, { opacity: 0, duration: 0.6 });
            gsap.to(loader, { "--r": `${Math.hypot(innerWidth, innerHeight) + 240}px`, duration: 1.7, ease: "power3.inOut" });
          });
      }, 2.5)
      .to({}, { duration: 2.0 }); // let the reveal finish before the scroll unlocks
    tl.add(() => introHero(), 3.9); // the scene starts arriving while the dark is still opening
  });
}

/* ---------- hero entrance, choreographed after the opening ---------- */
let introHero = () => {};

/* ---------- page ---------- */
const loaded = runLoader();
initSite({
  motion: "fluid",
  smooth: { lerp: 0.085 },
  onReady() {
    initSeasons();
    if (reducedMotion()) { startCloud(); return; }
    initFill();
    animateScene(); // lighthouse beam sweep + lamp breathing
    gsap.set(".nav, .pills, .hero__note, .hero__hint, .hero__scroll, .hero__sub, .hero__actions, .eyebrow__icon", { autoAlpha: 0, y: 14 });
    const title = SplitText.create(".hero__title", { type: "lines", mask: "lines", autoSplit: true });
    gsap.set(title.lines, { yPercent: 110 });
    const eyebrow = document.querySelector(".eyebrow__text"), full = eyebrow.textContent;
    eyebrow.textContent = "";
    let introDone = false;
    introHero = () => {
      if (introDone) return; introDone = true;
      gsap.from([".scene__back", ".scene__front", "#beam-motes"], { scale: 1.08, duration: 3, ease: "power3.out", transformOrigin: "28% 33%" });
      // the light travels out of the lamp, then the cloud gathers
      gsap.to({}, { duration: 2.2, ease: "power2.out", onUpdate() { beamReveal = gsap.parseEase("power2.out")(this.progress()); }, delay: 0.25 });
      gsap.delayedCall(0.6, startCloud);
      const tl = gsap.timeline({ delay: 0.9 });
      tl.to(".eyebrow__icon", { autoAlpha: 1, y: 0, duration: 0.5 })
        .to({ n: 0 }, { n: full.length, duration: 0.9, ease: "none", onUpdate() { eyebrow.textContent = full.slice(0, Math.round(this.targets()[0].n)); } }, "<")
        .to(title.lines, { yPercent: 0, duration: 1.4, ease: "expo.out", stagger: 0.11 }, "<0.15")
        .to(".hero__sub, .hero__actions", { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.1 }, "-=0.9")
        .to(".nav, .pills, .hero__note, .hero__hint, .hero__scroll", { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.06 }, "<0.1");
    };
    loaded.then(() => introHero()); // safety: if the opening was skipped, still run the entrance
    // gentle parallax as the hero scrolls away
    gsap.to(".scene", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    // footer wordmark rises into place
    gsap.from(".foot__mark", { yPercent: 40, ease: "none", scrollTrigger: { trigger: ".foot", start: "top bottom", end: "bottom bottom", scrub: true } });
  },
});
