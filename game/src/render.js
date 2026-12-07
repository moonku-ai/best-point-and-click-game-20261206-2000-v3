// Everything drawn on top of the painted world: the HUD (top bar, objectives,
// dialogue, inventory, scene dots), the hotspot markers, and the four screens
// (title, how-to, paused, victory). HUD geometry lives here and is exported so
// main.js can hit-test clicks against the same rectangles it draws.
import { FIELD, ITEMS, OBJECTIVES, PALETTE, TIME_LIMIT } from './config.js';
import { SCENES, SCENE_ORDER } from './scenes.js';
import { drawCat, drawDeck, drawMarketBoats, drawParticles, drawPerson, drawSceneProps, drawSky, drawWater } from './art.js';
import { SCREEN_HOWTO, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

export const TOP_BAR_H = 44;
export const BTN_HINT = { x: 984, y: 6, w: 96, h: 32 };
export const BTN_MUTE = { x: 1088, y: 6, w: 64, h: 32 };
export const BTN_PAUSE = { x: 1160, y: 6, w: 104, h: 32 };
export const OBJ_PANEL = { x: 12, y: 52, w: 296, h: 214 };
export const DLG_BOX = { x: 320, y: 52, w: 640, h: 92 };
export const INV_Y = 648;
export const NAV_Y = 622;
export const TITLE_BTNS = {
  continue: { x: 490, y: 340, w: 300, h: 56 },
  play: { x: 490, y: 414, w: 300, h: 56 },
  howto: { x: 490, y: 486, w: 300, h: 56 },
};
export const PAUSE_BTNS = {
  resume: { x: 490, y: 300, w: 300, h: 56 },
  restart: { x: 490, y: 372, w: 300, h: 56 },
  title: { x: 490, y: 444, w: 300, h: 56 },
};
export const OVER_BTNS = {
  again: { x: 490, y: 480, w: 300, h: 56 },
  title: { x: 490, y: 552, w: 300, h: 56 },
};
export const HOWTO_BACK = { x: 490, y: 600, w: 300, h: 56 };

const BOAT_PAINT = {
  dermaga: '#8a5a33',
  jamu: PALETTE.boatRed,
  buah: PALETTE.boatGreen,
  bunga: PALETTE.boatPink,
  warung: PALETTE.boatYellow,
  ujung: PALETTE.boatBlue,
};

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.fillStyle = `rgba(18, 52, 61, ${alpha})`;
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 179, 71, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function button(ctx, r, label, active) {
  ctx.fillStyle = active ? PALETTE.amber : PALETTE.panelSoft;
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = active ? PALETTE.ink : PALETTE.text;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, r.x + r.w / 2, r.y + r.h / 2 + 1);
}

function fmtTime(seconds) {
  const left = Math.max(0, Math.ceil(TIME_LIMIT - seconds));
  const m = Math.floor(left / 60);
  const s = left % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth || FIELD.width;
    const h = canvas.clientHeight || FIELD.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
  }

  function drawWorld(state, screen) {
    const t = state.time;
    drawSky(ctx, t);
    drawWater(ctx, t);
    drawMarketBoats(ctx, t);
    drawDeck(ctx, BOAT_PAINT[state.scene]);
    drawSceneProps(ctx, state.scene, state.flags, t);
    const scene = SCENES[state.scene];
    // NPCs, then Kirana (she walks in front).
    for (const npc of scene.npcs) {
      drawPerson(ctx, npc.id, npc.x, scene.groundY, {});
      ctx.fillStyle = PALETTE.text;
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      const names = { lastri: 'Nek Lastri', dimas: 'Dimas', sari: 'Bu Sari', ayu: 'Mbak Ayu', budi: 'Pak Budi', slamet: 'Pak Slamet', darma: 'Pak Darma' };
      ctx.fillText(names[npc.id] || npc.id, npc.x, scene.groundY - 150);
    }
    if (state.scene === 'warung') drawCat(ctx, 975, 580, state.flags.catFed);
    const k = state.kirana;
    drawPerson(ctx, 'kirana', k.x, scene.groundY, { walk: k.walkPhase, facing: k.facing });
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Kirana', k.x, scene.groundY - 150);
    drawParticles(ctx, t, state.flags.stoveLit);
    drawHotspots(state);
  }

  function drawHotspots(state) {
    const scene = SCENES[state.scene];
    for (const hs of scene.hotspots) {
      const cx = hs.x + hs.w / 2;
      const cy = hs.y - 14;
      // Diamond marker.
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = hs.kind === 'travel' ? PALETTE.boatBlue : PALETTE.amber;
      ctx.strokeStyle = '#fff3d6';
      ctx.lineWidth = 2;
      ctx.fillRect(-8, -8, 16, 16);
      ctx.strokeRect(-8, -8, 16, 16);
      ctx.restore();
      // Label pill under the diamond, clamped inside the frame.
      ctx.font = 'bold 12px system-ui, sans-serif';
      const w = ctx.measureText(hs.label).width + 16;
      const pillX = Math.max(6, Math.min(FIELD.width - w - 6, cx - w / 2));
      ctx.fillStyle = 'rgba(18, 52, 61, 0.85)';
      rr(ctx, pillX, cy + 12, w, 20, 9);
      ctx.fill();
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(hs.label, pillX + w / 2, cy + 23);
    }
  }

  function drawTopBar(state, screen) {
    ctx.fillStyle = 'rgba(18, 52, 61, 0.92)';
    ctx.fillRect(0, 0, FIELD.width, TOP_BAR_H);
    ctx.fillStyle = PALETTE.amber;
    ctx.fillRect(0, TOP_BAR_H - 2, FIELD.width, 2);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Pasar Terapung Fajar — ${SCENES[state.scene].name}`, 16, 22);
    // Timer.
    const left = Math.max(0, TIME_LIMIT - state.elapsed);
    ctx.fillStyle = left < 300 ? '#ff7a6b' : PALETTE.text;
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Fajar ${fmtTime(state.elapsed)}`, 640, 22);
    // Score.
    ctx.fillStyle = PALETTE.amber;
    ctx.textAlign = 'right';
    ctx.fillText(`Skor ${state.score}`, 960, 22);
    if (screen === SCREEN_PLAY) {
      button(ctx, BTN_HINT, 'Petunjuk', false);
      button(ctx, BTN_MUTE, state.muted ? 'Suara: Mati' : 'Suara', false);
      button(ctx, BTN_PAUSE, 'Jeda (Esc)', false);
    }
  }

  function drawObjectives(world) {
    const { x, y, w, h } = OBJ_PANEL;
    panel(ctx, x, y, w, h, 0.82);
    ctx.fillStyle = PALETTE.amber;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(`Tujuan  ${world.objectivesDoneCount()}/9`, x + 12, y + 22);
    ctx.font = '13px system-ui, sans-serif';
    for (let i = 0; i < OBJECTIVES.length; i += 1) {
      const o = OBJECTIVES[i];
      const done = world.objectiveDone(o.id);
      ctx.fillStyle = done ? '#7fc8b5' : PALETTE.text;
      ctx.fillText(done ? '✓' : '○', x + 12, y + 46 + i * 19);
      ctx.fillStyle = done ? 'rgba(255, 243, 214, 0.55)' : PALETTE.text;
      ctx.fillText(o.text, x + 32, y + 46 + i * 19);
    }
  }

  function drawDialogue(state) {
    if (!state.dialogue) return;
    const { x, y, w, h } = DLG_BOX;
    ctx.fillStyle = 'rgba(253, 246, 227, 0.97)';
    rr(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    if (state.dialogue.who) ctx.fillText(state.dialogue.who, x + 16, y + 26);
    ctx.font = '15px system-ui, sans-serif';
    wrapText(ctx, state.dialogue.text, x + 16, y + 50, w - 32, 20);
    ctx.fillStyle = 'rgba(36, 26, 18, 0.5)';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('klik untuk lanjut', x + w - 12, y + h - 10);
  }

  function wrapText(ctx, text, x, y, maxW, lh) {
    const words = text.split(' ');
    let line = '';
    let yy = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, yy);
        line = word;
        yy += lh;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, x, yy);
  }

  function drawInventory(state, world) {
    const items = world.inventory.list();
    const slot = 58;
    const gap = 8;
    const total = Math.max(1, items.length) * (slot + gap) - gap;
    let sx = (FIELD.width - total) / 2;
    ctx.fillStyle = 'rgba(18, 52, 61, 0.92)';
    rr(ctx, sx - 10, INV_Y - 6, total + 20, 70, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 179, 71, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    items.forEach((id, i) => {
      const x = sx + i * (slot + gap);
      const selected = state.selectedItem === id;
      ctx.fillStyle = selected ? PALETTE.amber : '#fdf6e3';
      rr(ctx, x, INV_Y, slot, slot, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? '#fff3d6' : 'rgba(36, 26, 18, 0.4)';
      ctx.lineWidth = selected ? 3 : 1.5;
      ctx.stroke();
      // Item glyph: coloured disc with its initial.
      ctx.fillStyle = ITEMS[id].color;
      ctx.beginPath();
      ctx.arc(x + slot / 2, INV_Y + 22, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ITEMS[id].label.charAt(0), x + slot / 2, INV_Y + 23);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = '10px system-ui, sans-serif';
      ctx.fillText(ITEMS[id].short || ITEMS[id].label, x + slot / 2, INV_Y + 48);
    });
    if (items.length === 0) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = '13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Tas kosong — klik keranjang tua di dermaga', FIELD.width / 2, INV_Y + 29);
    }
    if (state.selectedItem) {
      ctx.fillStyle = PALETTE.text;
      ctx.font = '12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Dipilih: ${ITEMS[state.selectedItem].label} — klik barang lain untuk menggabung`, FIELD.width / 2, INV_Y - 14);
    }
  }

  function drawNavDots(state) {
    const n = SCENE_ORDER.length;
    const gap = 40;
    const total = (n - 1) * gap;
    let sx = (FIELD.width - total) / 2;
    for (let i = 0; i < n; i += 1) {
      const id = SCENE_ORDER[i];
      const cx = sx + i * gap;
      const active = state.scene === id;
      ctx.fillStyle = active ? PALETTE.amber : 'rgba(255, 243, 214, 0.6)';
      ctx.beginPath();
      ctx.arc(cx, NAV_Y, active ? 10 : 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(18, 52, 61, 0.9)';
      ctx.lineWidth = 2;
      ctx.stroke();
      if (active) {
        ctx.fillStyle = PALETTE.text;
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(SCENES[id].name, cx, NAV_Y - 16);
      }
    }
  }

  function drawHoverLabel(hover, pointer) {
    if (!hover || !pointer.inside) return;
    const verbs = { talk: 'Bicara', look: 'Lihat', take: 'Ambil', use: 'Pakai', travel: 'Pergi ke' };
    const text = `${verbs[hover.kind] || ''}: ${hover.label}`;
    ctx.font = 'bold 13px system-ui, sans-serif';
    const w = ctx.measureText(text).width + 18;
    let x = Math.min(FIELD.width - w - 8, Math.max(8, pointer.x + 14));
    let y = Math.min(FIELD.height - 30, pointer.y + 16);
    ctx.fillStyle = 'rgba(36, 26, 18, 0.92)';
    rr(ctx, x, y, w, 24, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 9, y + 13);
  }

  function drawTitle(state, hasSave, best) {
    drawSky(ctx, state.time);
    drawWater(ctx, state.time);
    drawDeck(ctx, PALETTE.boatRed);
    drawPerson(ctx, 'lastri', 300, 600, {});
    drawPerson(ctx, 'kirana', 640, 600, {});
    drawPerson(ctx, 'darma', 980, 600, {});
    drawParticles(ctx, state.time, false);
    ctx.fillStyle = 'rgba(18, 52, 61, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('Pasar Terapung Fajar', FIELD.width / 2, 150);
    ctx.fillStyle = PALETTE.amber;
    ctx.font = '20px Georgia, serif';
    ctx.fillText('Bantu Kirana meracik Jamu Fajar sebelum matahari terbit', FIELD.width / 2, 190);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('Point & click • 6 perahu • 9 langkah • 3 misi sampingan • Klik untuk berjalan dan memakai', FIELD.width / 2, 222);
    if (hasSave) button(ctx, TITLE_BTNS.continue, 'Lanjutkan', true);
    button(ctx, TITLE_BTNS.play, hasSave ? 'Mulai dari Awal' : 'Mulai Bermain', !hasSave);
    button(ctx, TITLE_BTNS.howto, 'Cara Bermain', false);
    if (best > 0) {
      ctx.fillStyle = PALETTE.text;
      ctx.font = '15px system-ui, sans-serif';
      ctx.fillText(`Skor terbaik: ${best}`, FIELD.width / 2, 580);
    }
    ctx.fillStyle = 'rgba(255, 243, 214, 0.7)';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('Sebuah permainan orisinal • Gambar, suara, dan cerita dibuat untuk permainan ini', FIELD.width / 2, 700);
  }

  function drawHowto() {
    ctx.fillStyle = 'rgba(18, 52, 61, 0.96)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(ctx, 340, 60, 600, 520, 1);
    ctx.fillStyle = PALETTE.amber;
    ctx.font = 'bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Cara Bermain', 640, 110);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '16px system-ui, sans-serif';
    ctx.textAlign = 'left';
    const lines = [
      '• Klik di mana saja untuk berjalan ke sana.',
      '• Klik orang untuk bicara, klik benda untuk memakai atau mengambil.',
      '• Kirana berjalan dulu, lalu memakai — klik sekali, tunggu sampai.',
      '• Klik dua barang di tas untuk menggabungkannya (kunyit + jahe).',
      '• Ikuti daftar Tujuan di kiri atas: 9 langkah sampai Jamu Fajar.',
      '• NPC mengingat apa yang kamu lakukan — bicara lagi setelah membantu.',
      '• Tombol Petunjuk (atau H) memberi tahu langkah berikutnya.',
      '• Esc menjeda. M untuk suara. Permainan tersimpan otomatis.',
      '• Matahari terbit dalam 25 menit — bonus waktu berkurang, tapi',
      '  permainan tidak pernah gagal karena waktu.',
    ];
    lines.forEach((line, i) => ctx.fillText(line, 380, 160 + i * 32));
    button(ctx, HOWTO_BACK, 'Kembali', true);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(18, 52, 61, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(ctx, 440, 220, 400, 300, 1);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Jeda', 640, 270);
    button(ctx, PAUSE_BTNS.resume, 'Lanjutkan', true);
    button(ctx, PAUSE_BTNS.restart, 'Mulai dari Awal', false);
    button(ctx, PAUSE_BTNS.title, 'Kembali ke Judul', false);
  }

  function drawVictory(state) {
    drawWorld(state, SCREEN_OVER);
    ctx.fillStyle = 'rgba(18, 52, 61, 0.66)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(ctx, 390, 120, 500, 340, 1);
    ctx.fillStyle = PALETTE.amber;
    ctx.font = 'bold 32px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Jamu Fajar Tersaji!', 640, 175);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText('Pak Darma menyeruput jamu biru keemasan itu.', 640, 210);
    ctx.fillText('Pasar terapung pun hidup menyambut fajar.', 640, 236);
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Skor akhir: ${state.score}`, 450, 290);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(`Bonus waktu: +${state.timeBonus}`, 450, 318);
    const sideDone = (state.flags.sandalDone ? 1 : 0) + (state.flags.catFed ? 1 : 0) + (state.flags.netFixed ? 1 : 0);
    ctx.fillText(`Tujuan selesai: 9/9  •  Misi sampingan: ${sideDone}/3`, 450, 344);
    if (state.score >= state.best && state.score > 0) {
      ctx.fillStyle = PALETTE.amber;
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.fillText('Skor terbaik baru!', 450, 372);
    }
    button(ctx, OVER_BTNS.again, 'Main Lagi', true);
    button(ctx, OVER_BTNS.title, 'Kembali ke Judul', false);
  }

  return {
    resize,
    draw(state, screen, world, hover, pointer, hasSave) {
      ctx.clearRect(0, 0, FIELD.width, FIELD.height);
      if (screen === SCREEN_TITLE) {
        drawTitle(state, hasSave, state.best);
        return;
      }
      if (screen === SCREEN_HOWTO) {
        drawHowto();
        return;
      }
      if (screen === SCREEN_OVER) {
        drawVictory(state);
        return;
      }
      drawWorld(state, screen);
      drawTopBar(state, screen);
      drawObjectives(world);
      drawDialogue(state);
      drawNavDots(state);
      drawInventory(state, world);
      if (state.hint) {
        ctx.fillStyle = 'rgba(253, 246, 227, 0.97)';
        const w = 420;
        rr(ctx, FIELD.width - w - 16, 52, w, 56, 10);
        ctx.fill();
        ctx.fillStyle = PALETTE.ink;
        ctx.font = 'bold 13px system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText('Petunjuk:', FIELD.width - w - 4, 74);
        ctx.font = '13px system-ui, sans-serif';
        ctx.fillText(state.hint, FIELD.width - w - 4, 94);
      }
      drawHoverLabel(hover, pointer);
      if (screen === SCREEN_PAUSED) drawPaused();
    },
  };
}

/** Hit-test a click against the HUD of the play screen. Returns an action or null. */
export function hudHitPlay(x, y, state, world) {
  if (inRect(x, y, BTN_PAUSE)) return { type: 'pause' };
  if (inRect(x, y, BTN_MUTE)) return { type: 'mute' };
  if (inRect(x, y, BTN_HINT)) return { type: 'hint' };
  if (state.dialogue && inRect(x, y, DLG_BOX)) return { type: 'dismiss' };
  // Inventory slots.
  const items = world.inventory.list();
  const slot = 58;
  const gap = 8;
  const total = Math.max(1, items.length) * (slot + gap) - gap;
  const sx = (FIELD.width - total) / 2;
  for (let i = 0; i < items.length; i += 1) {
    const r = { x: sx + i * (slot + gap), y: INV_Y, w: slot, h: slot };
    if (inRect(x, y, r)) return { type: 'inventory', index: i };
  }
  // Scene dots.
  const n = SCENE_ORDER.length;
  const gapD = 40;
  const totalD = (n - 1) * gapD;
  const sxD = (FIELD.width - totalD) / 2;
  for (let i = 0; i < n; i += 1) {
    const cx = sxD + i * gapD;
    if (Math.hypot(x - cx, y - NAV_Y) <= 14) return { type: 'nav', scene: SCENE_ORDER[i] };
  }
  return null;
}

export function hudHitTitle(x, y, hasSave) {
  if (hasSave && inRect(x, y, TITLE_BTNS.continue)) return { type: 'continue' };
  if (inRect(x, y, TITLE_BTNS.play)) return { type: 'play' };
  if (inRect(x, y, TITLE_BTNS.howto)) return { type: 'howto' };
  return null;
}

export function hudHitHowto(x, y) {
  if (inRect(x, y, HOWTO_BACK)) return { type: 'back' };
  return null;
}

export function hudHitPaused(x, y) {
  if (inRect(x, y, PAUSE_BTNS.resume)) return { type: 'resume' };
  if (inRect(x, y, PAUSE_BTNS.restart)) return { type: 'restart' };
  if (inRect(x, y, PAUSE_BTNS.title)) return { type: 'title' };
  return null;
}

export function hudHitOver(x, y) {
  if (inRect(x, y, OVER_BTNS.again)) return { type: 'again' };
  if (inRect(x, y, OVER_BTNS.title)) return { type: 'title' };
  return null;
}
