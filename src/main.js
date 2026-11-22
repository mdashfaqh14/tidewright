import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/instrument-sans";
import "@fontsource/vt323/400.css";
import "./lib/site-director/effects.css";
import { initSite, gsap, reducedMotion, soundscape } from "./lib/site-director/index.js";
import { imageParticles } from "./lib/site-director/image-particles.js";
import { particles } from "./lib/site-director/particles.js";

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
    <radialGradient id="mglow"><stop offset="0" stop-color="#f3dfae" stop-opacity=".32"/><stop offset=".35" stop-color="#e9c98a" stop-opacity=".12"/><stop offset="1" stop-color="#e9c98a" stop-opacity="0"/></radialGradient>
  </defs>
  <rect x="-2000" width="5600" height="1000" fill="url(#sky)"/>
  <g>${stars}</g>
  <circle cx="${moon.x}" cy="${moon.y}" r="${moon.r * 2.6}" fill="url(#mglow)"/>
  <radialGradient id="mface" cx=".42" cy=".4"><stop offset="0" stop-color="#e9dfc4" stop-opacity=".2"/><stop offset=".7" stop-color="#c9bfa5" stop-opacity=".1"/><stop offset="1" stop-color="#c9bfa5" stop-opacity=".04"/></radialGradient>
  <circle id="moon-slot" cx="${moon.x}" cy="${moon.y}" r="${moon.r}" fill="url(#mface)"/>
</svg>`;
}

function front({ vb, moon, lx }) {
  const r = rng(21);
  const dx = lx - 415;
  // moon reflection: short glints that narrow towards the horizon
  let glints = "";
  for (let i = 0; i < 34; i++) {
    const y = 668 + i * 9 + r() * 4, w = (18 + i * 5) * (0.5 + r() * 0.9);
    glints += `<rect class="glint" style="--d:${(r() * 3).toFixed(2)}s" x="${(moon.x - w / 2 + (r() - 0.5) * (30 + i * 4)).toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${(1.4 + i * 0.09).toFixed(2)}" rx="1" fill="#f3dfae" opacity="${(0.75 - i * 0.017).toFixed(2)}"/>`;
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

const moonSource = (ctx, w, h) => {
  const r = rng(3);
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w * 0.38, h * 0.36, 0, w * 0.5, h * 0.5, w * 0.56);
  g.addColorStop(0, "#fffaf0"); g.addColorStop(0.6, "#e8e1cc"); g.addColorStop(1, "#9a9586");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2, 0, 7); ctx.fill();
  // maria: soft darker seas
  for (const [x, y, s] of [[0.36, 0.4, 0.2], [0.58, 0.32, 0.14], [0.62, 0.6, 0.18], [0.42, 0.66, 0.1]]) {
    const m = ctx.createRadialGradient(w * x, h * y, 0, w * x, h * y, w * s);
    m.addColorStop(0, "rgba(40,38,34,.75)"); m.addColorStop(1, "rgba(40,38,34,0)");
    ctx.fillStyle = m; ctx.fillRect(0, 0, w, h);
  }
  // craters: dark bowl, bright rim
  for (let i = 0; i < 16; i++) {
    const x = w * (0.18 + r() * 0.64), y = h * (0.18 + r() * 0.64), s = w * (0.02 + r() * 0.05);
    ctx.fillStyle = "rgba(30,28,24,.7)"; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,250,235,.35)"; ctx.beginPath(); ctx.arc(x - s * 0.35, y - s * 0.35, s * 0.45, 0, 7); ctx.fill();
  }
};

/* ---------- scene build + moon placement ---------- */
const moonCanvas = document.getElementById("moon");
const lampCanvas = document.getElementById("lamp-motes");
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
  const slot = document.querySelector("#moon-slot").getBoundingClientRect();
  const big = slot.width / 0.62;
  Object.assign(moonCanvas.style, {
    left: `${slot.left - hero.left + slot.width / 2 - big / 2}px`, top: `${slot.top - hero.top + slot.height / 2 - big / 2}px`,
    width: `${big}px`, height: `${big}px`,
  });
  // the lamp lights: a column of slow fireflies around the lantern
  const lamp = document.querySelector(".lampglow").getBoundingClientRect();
  const r = lamp.width / 2, cx = lamp.left - hero.left + r, cy = lamp.top - hero.top + r;
  Object.assign(lampCanvas.style, {
    left: `${cx - r * 3}px`, top: `${cy - r * 4.6}px`, width: `${r * 6}px`, height: `${r * 7.4}px`,
  });
}
render();
let sceneTweens = [];
function animateScene() {
  sceneTweens.forEach((t) => t.kill());
  sceneTweens = [
    gsap.fromTo(".beam", { rotation: -2, svgOrigin: "432 330" }, { rotation: 4, svgOrigin: "432 330", duration: 7, ease: "sine.inOut", yoyo: true, repeat: -1 }),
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

particles(lampCanvas, {
  onTouch(p) {
    // higher light = higher note; nearer (bigger) lights ring louder
    const degree = Math.round((1 - p.ny) * 5 + p.nx * 3); // a sweep across the lights plays a rising phrase
    sound.play("bell", degree, { octave: 1, velocity: 0.35 + p.z * 0.55, grid: 1 });
  },
});

imageParticles(moonCanvas, {
  source: moonSource,
  radius: 40,
  onStir({ nx, energy }) {
    // letters pour where you touch: left-to-right walks up the scale, one slow bowl note per beat at most
    const degree = Math.round(gsap.utils.clamp(0.19, 0.81, nx) * 8 - 1.5);
    sound.play("bowl", degree, { octave: -1, velocity: Math.min(0.9, 0.35 + energy / 25), grid: 2, minGap: 4 });
  },
});

/* ---------- page ---------- */
initSite({
  motion: "fluid",
  smooth: { lerp: 0.085 },
  onReady() {
    if (reducedMotion()) return;
    const sceneLayers = [".scene__back", ".scene__front"];
    gsap.from(sceneLayers, { scale: 1.06, autoAlpha: 0, duration: 2.2, ease: "power2.out", stagger: 0.15, transformOrigin: "50% 40%" });
    gsap.from(".nav, .pills, .eyebrow, .hero__note, .hero__hint", { autoAlpha: 0, y: 14, duration: 1, delay: 0.8, stagger: 0.08 });

    animateScene(); // lighthouse beam sweep + lamp breathing

    // gentle parallax as the hero scrolls away
    gsap.to(".scene", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  },
});

/* ---------- season paintings (same generator, different weather) ---------- */
const SEASONS = {
  spring: { sky: ["#f1d9b5", "#e8b98a"], sea: "#6f8f8c", sun: "#fff3da", land: "#3a4a44" },
  storm: { sky: ["#36464f", "#5c6b70"], sea: "#22343b", sun: "#9fb0b0", land: "#141c20" },
  winter: { sky: ["#0d1a2a", "#28455a"], sea: "#0f2430", sun: "#efe4c8", land: "#060b10" },
};
document.querySelectorAll("[data-art]").forEach((el, i) => {
  const s = SEASONS[el.dataset.art], r = rng(40 + i);
  let lines = "";
  for (let k = 0; k < 14; k++) lines += `<rect x="${(r() * 400).toFixed(0)}" y="${(250 + k * 11).toFixed(0)}" width="${(30 + r() * 120).toFixed(0)}" height="1.2" fill="#fff" opacity=".12"/>`;
  const rain = el.dataset.art === "storm" ? Array.from({ length: 70 }, () => { const x = r() * 460, y = r() * 230; return `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x - 9).toFixed(0)}" y2="${(y + 24).toFixed(0)}" stroke="#d6dede" stroke-opacity="${(0.12 + r() * 0.2).toFixed(2)}"/>`; }).join("") : "";
  el.innerHTML = `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="s${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.sky[0]}"/><stop offset="1" stop-color="${s.sky[1]}"/></linearGradient></defs>
    <rect width="400" height="250" fill="url(#s${i})"/><circle cx="${280 - i * 60}" cy="${120 + i * 15}" r="${38 - i * 4}" fill="${s.sun}" opacity=".9"/>${rain}
    <rect y="248" width="400" height="252" fill="${s.sea}"/>${lines}
    <path d="M-10 500 L-10 300 C40 296 80 280 120 262 L150 246 L176 246 C190 256 210 270 240 290 C280 320 300 380 320 500 Z" fill="${s.land}"/>
    <polygon points="152,246 172,246 168,180 156,180" fill="${s.land}"/><rect x="155" y="166" width="14" height="14" fill="${el.dataset.art === "spring" ? s.land : "#ffc76a"}"/>
  </svg>`;
});
