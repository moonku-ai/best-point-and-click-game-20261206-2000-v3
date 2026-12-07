// All painting: the dawn sky, the water, the boats, the props and the people.
// Characters read by silhouette: each one has a distinct head covering, colour and
// shape (Kirana's yellow scarf, Lastri's purple kebaya and grey bun, Slamet's cap).
import { FIELD, PALETTE } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** The dawn sky, sun, clouds and distant stilt houses — shared by every scene. */
export function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 340);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.85, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, 340);
  // Sun low on the horizon, with a soft halo.
  const sunX = 980;
  const sunY = 285;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 150);
  halo.addColorStop(0, 'rgba(255, 243, 196, 0.9)');
  halo.addColorStop(0.4, 'rgba(255, 217, 122, 0.45)');
  halo.addColorStop(1, 'rgba(255, 217, 122, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 150, sunY - 150, 300, 300);
  ctx.fillStyle = PALETTE.sunCore;
  circle(ctx, sunX, sunY, 42);
  ctx.fillStyle = PALETTE.sun;
  circle(ctx, sunX, sunY, 34);
  // Slow clouds.
  ctx.fillStyle = 'rgba(255, 243, 214, 0.55)';
  for (let i = 0; i < 5; i += 1) {
    const cx = ((i * 280 + t * 6) % 1500) - 120;
    const cy = 60 + (i % 3) * 42;
    ellipse(ctx, cx, cy, 70, 14);
    ellipse(ctx, cx + 45, cy + 6, 55, 11);
  }
  // Birds crossing the sky.
  ctx.strokeStyle = 'rgba(36, 26, 18, 0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const bx = ((i * 340 + t * 22) % 1500) - 120;
    const by = 90 + i * 26;
    const flap = Math.sin(t * 6 + i * 2) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 10, by);
    ctx.quadraticCurveTo(bx - 3, by - 6 - flap, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 6 - flap, bx + 10, by);
    ctx.stroke();
  }
  // Distant stilt houses on the far shore.
  ctx.fillStyle = '#3a2f3a';
  for (let i = 0; i < 7; i += 1) {
    const hx = 40 + i * 185;
    const hw = 90 + (i % 3) * 22;
    ctx.fillRect(hx, 268, hw, 52);
    ctx.beginPath();
    ctx.moveTo(hx - 8, 268);
    ctx.lineTo(hx + hw / 2, 238);
    ctx.lineTo(hx + hw + 8, 268);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.fillRect(hx + 18, 282, 12, 14);
    ctx.fillRect(hx + hw - 34, 282, 12, 14);
    ctx.fillStyle = '#3a2f3a';
    ctx.fillRect(hx + 12, 320, 6, 14);
    ctx.fillRect(hx + hw - 18, 320, 6, 14);
  }
}

/** The water band with sun glints and drifting ripples. */
export function drawWater(ctx, t) {
  const g = ctx.createLinearGradient(0, 330, 0, FIELD.height);
  g.addColorStop(0, PALETTE.water);
  g.addColorStop(1, PALETTE.waterDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 330, FIELD.width, FIELD.height - 330);
  // Sun glints: a shimmering path under the sun.
  for (let i = 0; i < 26; i += 1) {
    const gy = 345 + i * 13;
    const wob = Math.sin(t * 1.4 + i * 1.7) * 26;
    const gw = 90 - i * 2 + Math.sin(t * 2 + i) * 14;
    ctx.fillStyle = `rgba(242, 166, 90, ${0.34 - i * 0.011})`;
    ctx.fillRect(980 - gw / 2 + wob, gy, gw, 3);
  }
  // Ripples.
  ctx.strokeStyle = 'rgba(127, 200, 181, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i += 1) {
    const rx = ((i * 197 + t * 12) % 1400) - 60;
    const ry = 350 + (i % 5) * 70;
    const rw = 26 + (i % 4) * 12;
    ctx.beginPath();
    ctx.ellipse(rx, ry, rw, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Lily pads in the foreground water.
  ctx.fillStyle = '#2f7a4e';
  for (const [lx, ly, lr] of [[120, 690, 26], [1140, 678, 30], [620, 700, 22]]) {
    ctx.beginPath();
    ctx.arc(lx, ly, lr, 0.3, Math.PI * 2 - 0.3);
    ctx.lineTo(lx, ly);
    ctx.fill();
  }
}

/** The wooden deck / boat hull the characters walk on. `paint` is the boat colour. */
export function drawDeck(ctx, paint) {
  // Hull: a long boat shape under the deck.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(FIELD.width, 560);
  ctx.lineTo(FIELD.width - 40, 660);
  ctx.lineTo(40, 660);
  ctx.closePath();
  ctx.fill();
  // Painted stripe along the hull.
  ctx.fillStyle = paint;
  ctx.fillRect(0, 600, FIELD.width, 14);
  ctx.fillStyle = 'rgba(255,243,214,0.25)';
  ctx.fillRect(0, 600, FIELD.width, 3);
  // Deck planks.
  ctx.fillStyle = PALETTE.plank;
  ctx.fillRect(0, 560, FIELD.width, 44);
  ctx.strokeStyle = 'rgba(74, 50, 32, 0.6)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= FIELD.width; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x, 604);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 582);
  ctx.lineTo(FIELD.width, 582);
  ctx.stroke();
  // Rope rail at the deck edge.
  ctx.strokeStyle = '#d9c49a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 556);
  ctx.lineTo(FIELD.width, 556);
  ctx.stroke();
}

/** Other market boats floating in the mid-water, so the middle band is a market,
    not empty water. Small, with canopies and produce, drifting slowly. */
export function drawMarketBoats(ctx, t) {
  const boats = [
    { x: 180, y: 400, paint: '#c0392b', canopy: '#f2c94c', produce: '#e87a2e' },
    { x: 620, y: 440, paint: '#2f6fb2', canopy: '#fdf6e3', produce: '#3e8e5a' },
    { x: 1060, y: 415, paint: '#3e8e5a', canopy: '#e87a9e', produce: '#f2c94c' },
  ];
  for (const b of boats) {
    const bobY = Math.sin(t * 0.8 + b.x) * 3;
    const bx = b.x + Math.sin(t * 0.3 + b.y) * 8;
    const by = b.y + bobY;
    // Hull.
    ctx.fillStyle = '#4a3220';
    ctx.beginPath();
    ctx.moveTo(bx - 110, by);
    ctx.lineTo(bx + 110, by);
    ctx.lineTo(bx + 88, by + 26);
    ctx.lineTo(bx - 88, by + 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = b.paint;
    ctx.fillRect(bx - 110, by, 220, 7);
    // Canopy on poles.
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(bx - 70, by - 52, 5, 52);
    ctx.fillRect(bx + 65, by - 52, 5, 52);
    ctx.fillStyle = b.canopy;
    ctx.beginPath();
    ctx.moveTo(bx - 84, by - 50);
    ctx.quadraticCurveTo(bx, by - 78, bx + 84, by - 50);
    ctx.closePath();
    ctx.fill();
    // Produce piles.
    ctx.fillStyle = b.produce;
    for (let i = 0; i < 5; i += 1) circle(ctx, bx - 60 + i * 30, by - 8, 9);
    // A tiny seller silhouette.
    ctx.fillStyle = '#3a2a1a';
    circle(ctx, bx + 82, by - 34, 7);
    ctx.fillRect(bx + 75, by - 28, 14, 26);
    // Reflection.
    ctx.fillStyle = 'rgba(127, 200, 181, 0.18)';
    ctx.fillRect(bx - 88, by + 28, 176, 5);
  }
}

/** Drifting petals and stove smoke — the living air of the market. */
export function drawParticles(ctx, t, stoveLit) {
  // Petals drifting down.
  ctx.fillStyle = 'rgba(232, 122, 158, 0.75)';
  for (let i = 0; i < 12; i += 1) {
    const px = ((i * 173 + t * 14) % 1360) - 40;
    const py = (i * 97 + t * 26) % 620;
    const sway = Math.sin(t * 2 + i) * 12;
    ellipse(ctx, px + sway, py, 5, 3);
  }
  // Stove smoke, when the warung stove is lit: small, faint, quick to fade.
  if (stoveLit) {
    for (let i = 0; i < 5; i += 1) {
      const sy = 505 - ((t * 18 + i * 22) % 110);
      const sx = 605 + Math.sin(t + i) * 8 + i * 2;
      ctx.fillStyle = `rgba(230, 230, 220, ${0.22 - i * 0.035})`;
      circle(ctx, sx, sy, 4 + i * 1.2);
    }
  }
}

const SKIN = '#e8b98a';
const SKIN_DARK = '#c98f5f';

/** Torso colour per character, so the neck-to-hips bridge matches the outfit. */
const BODY_COLOR = {
  kirana: '#fdf6e3',
  lastri: PALETTE.lastriKebaya,
  dimas: '#e87a2e',
  sari: PALETTE.boatGreen,
  ayu: PALETTE.boatPink,
  budi: '#7a5a3a',
  slamet: '#2f4a6b',
  darma: '#2a7f7f',
};

/** One person, drawn from the feet up, readable by silhouette. */
export function drawPerson(ctx, id, x, feetY, opts = {}) {
  const walk = opts.walk || 0;
  const facing = opts.facing || 1;
  const bob = Math.abs(Math.sin(walk)) * 3;
  const hipY = feetY - 52 - bob;
  const headY = hipY - 52;
  ctx.save();
  // Scale the whole figure 1.3x around the feet, so characters read at thumbnail size.
  ctx.translate(x, feetY);
  ctx.scale(facing * 1.3, 1.3);
  ctx.translate(0, -feetY);
  // Legs (walking swing).
  const swing = Math.sin(walk) * 10;
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, hipY);
  ctx.lineTo(-6 + swing, feetY);
  ctx.moveTo(0, hipY);
  ctx.lineTo(6 - swing, feetY);
  ctx.stroke();
  // Neck and torso bridge: without this the head floats above the body.
  ctx.fillStyle = SKIN;
  ctx.fillRect(-5, headY + 10, 10, 10);
  ctx.fillStyle = BODY_COLOR[id] || '#8a5a33';
  ctx.fillRect(-15, headY + 12, 30, hipY - headY - 2);
  // Body by character.
  if (id === 'kirana') {
    // Red apron over a cream dress, yellow scarf.
    ctx.fillStyle = '#fdf6e3';
    ctx.beginPath();
    ctx.moveTo(-16, hipY);
    ctx.lineTo(16, hipY);
    ctx.lineTo(20, feetY - 6);
    ctx.lineTo(-20, feetY - 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.kiranaApron;
    ctx.beginPath();
    ctx.moveTo(-12, hipY + 4);
    ctx.lineTo(12, hipY + 4);
    ctx.lineTo(15, feetY - 8);
    ctx.lineTo(-15, feetY - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.kiranaScarf;
    ctx.beginPath();
    ctx.moveTo(-13, hipY + 2);
    ctx.lineTo(13, hipY + 2);
    ctx.lineTo(9, hipY + 16);
    ctx.lineTo(-9, hipY + 16);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'lastri') {
    // Purple kebaya, long skirt, grey bun.
    ctx.fillStyle = PALETTE.lastriKebaya;
    ctx.beginPath();
    ctx.moveTo(-18, hipY);
    ctx.lineTo(18, hipY);
    ctx.lineTo(22, feetY - 4);
    ctx.lineTo(-22, feetY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8d8f0';
    ctx.fillRect(-14, hipY + 2, 28, 6);
  } else if (id === 'dimas') {
    ctx.fillStyle = '#e87a2e';
    rr(ctx, -15, hipY, 30, 50, 8);
    ctx.fill();
  } else if (id === 'sari') {
    ctx.fillStyle = PALETTE.boatGreen;
    ctx.beginPath();
    ctx.moveTo(-17, hipY);
    ctx.lineTo(17, hipY);
    ctx.lineTo(21, feetY - 4);
    ctx.lineTo(-21, feetY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2c94c';
    ctx.fillRect(-13, hipY + 4, 26, 5);
  } else if (id === 'ayu') {
    ctx.fillStyle = PALETTE.boatPink;
    ctx.beginPath();
    ctx.moveTo(-16, hipY);
    ctx.lineTo(16, hipY);
    ctx.lineTo(20, feetY - 4);
    ctx.lineTo(-20, feetY - 4);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'budi') {
    ctx.fillStyle = '#7a5a3a';
    rr(ctx, -16, hipY, 32, 50, 8);
    ctx.fill();
    ctx.fillStyle = '#fdf6e3';
    ctx.fillRect(-12, hipY + 2, 24, 8);
  } else if (id === 'slamet') {
    ctx.fillStyle = '#2f4a6b';
    rr(ctx, -16, hipY, 32, 50, 8);
    ctx.fill();
  } else if (id === 'darma') {
    ctx.fillStyle = '#2a7f7f';
    rr(ctx, -16, hipY, 32, 50, 8);
    ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.fillRect(-10, hipY + 4, 20, 4);
  }
  // Arms.
  ctx.strokeStyle = SKIN;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-12, hipY + 8);
  ctx.lineTo(-18, hipY + 30);
  ctx.moveTo(12, hipY + 8);
  ctx.lineTo(18, hipY + 30);
  ctx.stroke();
  // Head.
  ctx.fillStyle = SKIN;
  circle(ctx, 0, headY, 15);
  // Hair / head covering per character.
  if (id === 'kirana') {
    ctx.fillStyle = PALETTE.kiranaScarf;
    ctx.beginPath();
    ctx.arc(0, headY - 2, 16, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-16, headY - 4, 6, 22);
    ctx.fillRect(10, headY - 4, 6, 22);
  } else if (id === 'lastri') {
    ctx.fillStyle = '#8a8a8a';
    ctx.beginPath();
    ctx.arc(0, headY - 3, 14, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    circle(ctx, 0, headY - 16, 7);
  } else if (id === 'dimas') {
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(0, headY - 2, 15, Math.PI * 1.05, Math.PI * 1.95);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'sari') {
    ctx.fillStyle = '#3a2a1a';
    ctx.beginPath();
    ctx.arc(0, headY - 2, 15, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.boatGreen;
    ctx.fillRect(-15, headY - 6, 30, 5);
  } else if (id === 'ayu') {
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(0, headY - 2, 15, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e87a9e';
    circle(ctx, 13, headY - 12, 4);
  } else if (id === 'budi') {
    ctx.fillStyle = '#4a3220';
    ctx.beginPath();
    ctx.arc(0, headY - 2, 15, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d9c49a';
    ctx.beginPath();
    ctx.moveTo(-16, headY - 8);
    ctx.lineTo(16, headY - 8);
    ctx.lineTo(12, headY - 16);
    ctx.lineTo(-12, headY - 16);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'slamet') {
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(0, headY + 2, 8, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2f4a6b';
    ctx.beginPath();
    ctx.moveTo(-16, headY - 6);
    ctx.lineTo(16, headY - 6);
    ctx.lineTo(14, headY - 14);
    ctx.lineTo(-14, headY - 14);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'darma') {
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(0, headY - 2, 15, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2a7f7f';
    ctx.beginPath();
    ctx.moveTo(-15, headY - 8);
    ctx.lineTo(15, headY - 8);
    ctx.lineTo(10, headY - 15);
    ctx.lineTo(-10, headY - 15);
    ctx.closePath();
    ctx.fill();
  }
  // Face: two eyes.
  ctx.fillStyle = '#241a12';
  circle(ctx, 5, headY - 1, 1.8);
  circle(ctx, 11, headY - 1, 1.8);
  ctx.restore();
}

/** The orange market cat, sitting or walking. */
export function drawCat(ctx, x, y, fed) {
  ctx.fillStyle = '#e08a2e';
  ellipse(ctx, x, y, 26, 14);
  circle(ctx, x + 24, y - 12, 11);
  ctx.beginPath();
  ctx.moveTo(x + 16, y - 20);
  ctx.lineTo(x + 19, y - 30);
  ctx.lineTo(x + 23, y - 20);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 26, y - 21);
  ctx.lineTo(x + 29, y - 31);
  ctx.lineTo(x + 33, y - 20);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e08a2e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 24, y + 2);
  ctx.quadraticCurveTo(x - 38, y - 12, x - 30, y - 22);
  ctx.stroke();
  ctx.fillStyle = '#241a12';
  circle(ctx, x + 27, y - 13, 1.6);
  if (fed) {
    ctx.fillStyle = '#ffd97a';
    circle(ctx, x - 2, y - 26, 5);
  }
}

/** Props that belong to a scene, drawn before the characters. */
export function drawSceneProps(ctx, sceneId, flags, t) {
  if (sceneId === 'dermaga') {
    // Old basket with a coin glint.
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath();
    ctx.moveTo(150, 600);
    ctx.lineTo(260, 600);
    ctx.lineTo(248, 545);
    ctx.lineTo(162, 545);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4a3220';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(155 + i * 5, 600 - i * 2);
      ctx.lineTo(255 - i * 5, 600 - i * 2);
      ctx.stroke();
    }
    if (!flags.hasKoin) {
      ctx.fillStyle = '#f2c94c';
      circle(ctx, 205, 538, 9);
      ctx.fillStyle = 'rgba(255, 243, 196, 0.8)';
      circle(ctx, 205, 538, 4);
    }
    // Notice board.
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(1068, 400, 104, 130);
    ctx.fillStyle = '#fdf6e3';
    ctx.fillRect(1076, 408, 88, 114);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(1076, 408, 88, 22);
    ctx.fillStyle = '#241a12';
    ctx.fillRect(1086, 442, 68, 4);
    ctx.fillRect(1086, 454, 68, 4);
    ctx.fillRect(1086, 466, 48, 4);
    ctx.fillRect(1086, 482, 60, 4);
    ctx.fillRect(1068, 530, 8, 74);
    ctx.fillRect(1156, 530, 8, 74);
    // Loose plank.
    ctx.fillStyle = flags.plankDone ? '#a4713f' : '#c9a06a';
    ctx.save();
    ctx.translate(725, 600);
    ctx.rotate(flags.plankDone ? 0 : -0.12);
    ctx.fillRect(-65, -8, 130, 16);
    ctx.restore();
  } else if (sceneId === 'jamu') {
    // Stone mortar.
    ctx.fillStyle = '#7a7a72';
    ctx.beginPath();
    ctx.moveTo(390, 600);
    ctx.lineTo(510, 600);
    ctx.lineTo(495, 540);
    ctx.lineTo(405, 540);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a5a52';
    ellipse(ctx, 450, 542, 46, 10);
    if (flags.hasRamuan || flags.hasJamu) {
      ctx.fillStyle = flags.hasJamu ? '#5b7fd7' : '#b5763a';
      ellipse(ctx, 450, 540, 34, 7);
    }
    // Big pot on the stove.
    ctx.fillStyle = '#3a3a38';
    ctx.beginPath();
    ctx.moveTo(620, 600);
    ctx.lineTo(750, 600);
    ctx.lineTo(740, 520);
    ctx.lineTo(630, 520);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8d8b0';
    ellipse(ctx, 685, 520, 55, 9);
    ctx.fillStyle = 'rgba(242, 166, 90, 0.5)';
    ellipse(ctx, 685, 520, 44, 6);
    // Bottle rack.
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(800, 450, 130, 12);
    ctx.fillRect(800, 500, 130, 12);
    const bottleColors = ['#e8a13a', '#c0392b', '#3e8e5a', '#5b7fd7'];
    for (let i = 0; i < 4; i += 1) {
      ctx.fillStyle = bottleColors[i];
      rr(ctx, 810 + i * 30, 420 - (i % 2) * 4, 20, 34, 4);
      ctx.fill();
      ctx.fillStyle = '#d9c49a';
      ctx.fillRect(815 + i * 30, 412 - (i % 2) * 4, 10, 8);
    }
  } else if (sceneId === 'buah') {
    // Mango pile.
    for (let i = 0; i < 9; i += 1) {
      const mx = 740 + (i % 3) * 46;
      const my = 560 - Math.floor(i / 3) * 30;
      ctx.fillStyle = i % 2 ? '#f2a65a' : '#e87a2e';
      ellipse(ctx, mx, my, 24, 18);
      ctx.fillStyle = '#3e8e5a';
      ellipse(ctx, mx + 8, my - 14, 8, 4);
    }
    // Kunyit basket.
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath();
    ctx.moveTo(560, 600);
    ctx.lineTo(680, 600);
    ctx.lineTo(668, 550);
    ctx.lineTo(572, 550);
    ctx.closePath();
    ctx.fill();
    if (!flags.hasKunyit) {
      ctx.fillStyle = '#e08a2e';
      for (let i = 0; i < 5; i += 1) ellipse(ctx, 585 + i * 18, 545, 12, 7);
    }
    // Brass scale.
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(1015, 500);
    ctx.lineTo(1015, 570);
    ctx.moveTo(985, 570);
    ctx.lineTo(1045, 570);
    ctx.stroke();
    ctx.fillStyle = '#c9a227';
    circle(ctx, 1015, 505, 6);
    ctx.beginPath();
    ctx.moveTo(1015, 510);
    ctx.lineTo(975, 545);
    ctx.moveTo(1015, 510);
    ctx.lineTo(1055, 545);
    ctx.stroke();
    ellipse(ctx, 975, 552, 18, 5);
    ellipse(ctx, 1055, 552, 18, 5);
  } else if (sceneId === 'bunga') {
    // Flower baskets: telang (blue), melati (white), lotus stems.
    const baskets = [
      { x: 540, colors: ['#5b7fd7', '#7a9ae8'], full: !flags.hasTelang },
      { x: 660, colors: ['#f5f0e1', '#e8e0c8'], full: true },
    ];
    for (const b of baskets) {
      ctx.fillStyle = '#8a5a33';
      ctx.beginPath();
      ctx.moveTo(b.x, 600);
      ctx.lineTo(b.x + 100, 600);
      ctx.lineTo(b.x + 90, 545);
      ctx.lineTo(b.x + 10, 545);
      ctx.closePath();
      ctx.fill();
      if (b.full) {
        for (let i = 0; i < 6; i += 1) {
          ctx.fillStyle = b.colors[i % 2];
          circle(ctx, b.x + 15 + i * 14, 538, 8);
        }
      }
    }
    // Lotus flowers floating in the foreground water.
    for (const [lx, ly] of [[780, 665], [860, 680], [700, 688]]) {
      ctx.fillStyle = '#2f7a4e';
      ellipse(ctx, lx, ly, 22, 7);
      ctx.fillStyle = '#e87a9e';
      for (let p = 0; p < 5; p += 1) {
        const a = (p / 5) * Math.PI * 2;
        ellipse(ctx, lx + Math.cos(a) * 8, ly - 8 + Math.sin(a) * 3, 6, 3);
      }
      ctx.fillStyle = '#ffd97a';
      circle(ctx, lx, ly - 8, 3);
    }
  } else if (sceneId === 'warung') {
    // Charcoal stove with pot.
    ctx.fillStyle = '#3a3a38';
    ctx.beginPath();
    ctx.moveTo(545, 600);
    ctx.lineTo(665, 600);
    ctx.lineTo(650, 530);
    ctx.lineTo(560, 530);
    ctx.closePath();
    ctx.fill();
    if (flags.stoveLit) {
      ctx.fillStyle = '#e87a2e';
      ctx.beginPath();
      ctx.moveTo(575, 530);
      ctx.quadraticCurveTo(585, 500 + Math.sin(t * 8) * 4, 595, 530);
      ctx.quadraticCurveTo(605, 505, 615, 530);
      ctx.quadraticCurveTo(625, 500 - Math.sin(t * 8) * 4, 635, 530);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#2a2a28';
    ellipse(ctx, 605, 528, 46, 8);
    // Locked drawer cabinet.
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(755, 480, 120, 120);
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(765, 490, 100, 44);
    ctx.fillRect(765, 544, 100, 44);
    ctx.fillStyle = '#c9a227';
    circle(ctx, 815, 512, 6);
    circle(ctx, 815, 566, 6);
    if (flags.drawerOpen) {
      ctx.fillStyle = '#fdf6e3';
      ctx.fillRect(765, 490, 100, 44);
      ctx.fillStyle = '#7a5a9e';
      ctx.fillRect(790, 498, 50, 28);
    }
    // Cat on a crate.
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(915, 585, 120, 20);
    drawCat(ctx, 975, 580, flags.catFed);
  } else if (sceneId === 'ujung') {
    // Old lantern on a post.
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(718, 470, 10, 130);
    ctx.fillStyle = '#2a2a28';
    ctx.beginPath();
    ctx.moveTo(700, 470);
    ctx.lineTo(746, 470);
    ctx.lineTo(738, 410);
    ctx.lineTo(708, 410);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.fillRect(710, 425, 26, 32);
    ctx.fillStyle = 'rgba(255, 217, 122, 0.35)';
    circle(ctx, 723, 441, 34 + Math.sin(t * 3) * 3);
    if (!flags.hasKorek) {
      ctx.fillStyle = '#d95f4b';
      ctx.fillRect(700, 592, 26, 10);
      ctx.fillStyle = '#f2c94c';
      ctx.fillRect(704, 594, 18, 3);
    }
    // Tangled net.
    ctx.strokeStyle = '#c9c9b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      ctx.moveTo(920 + i * 28, 530);
      ctx.lineTo(940 + i * 22, 600);
    }
    for (let j = 0; j < 4; j += 1) {
      ctx.moveTo(920, 545 + j * 16);
      ctx.lineTo(1070, 535 + j * 18);
    }
    ctx.stroke();
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(915, 595, 160, 10);
    if (flags.netFixed) {
      ctx.fillStyle = '#3e8e5a';
      ctx.fillRect(920, 520, 150, 6);
    }
    // Little lighthouse at the far end.
    ctx.fillStyle = '#fdf6e3';
    ctx.fillRect(1150, 380, 60, 180);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(1150, 420, 60, 22);
    ctx.fillRect(1150, 480, 60, 22);
    ctx.fillStyle = '#2a2a28';
    ctx.fillRect(1142, 350, 76, 30);
    ctx.fillStyle = '#ffd97a';
    ctx.fillRect(1158, 358, 44, 14);
  }
}
