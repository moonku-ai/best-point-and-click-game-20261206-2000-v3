// The game state and the puzzle rules: what happens when Kirana reaches a hotspot,
// talks to an NPC, or combines two items. Every rule lives here, so the screenshot
// autopilot (shots.js) and real clicks (main.js) play the same game.
import { FIELD, OBJECTIVES, SCORE, TIME_LIMIT, USE_RANGE, WALK_SPEED } from './config.js';
import { SCENES } from './scenes.js';
import { createInventory } from './items.js';
import { lineFor, narration } from './dialogue.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_HOWTO = 'howto';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function freshFlags() {
  return {
    metLastri: false,
    hasKoin: false,
    hasKunyit: false,
    hasKorek: false,
    stoveLit: false,
    hasJahe: false,
    hasIkan: false,
    catFed: false,
    hasKunci: false,
    drawerOpen: false,
    hasResep: false,
    hasKail: false,
    plankDone: false,
    netFixed: false,
    hasTelang: false,
    hasRamuan: false,
    hasJamu: false,
    served: false,
    sandalDone: false,
    hasSandal: false,
    timeUp: false,
    hintShown: false,
  };
}

export function createWorld(random) {
  const inventory = createInventory();
  const state = {
    scene: 'dermaga',
    kirana: { x: 640, targetX: null, facing: 1, walkPhase: 0, moving: false },
    flags: freshFlags(),
    dialogue: null,
    dialogueTimer: 0,
    score: 0,
    elapsed: 0,
    won: false,
    timeBonus: 0,
    pending: null,
    selectedItem: null,
    hint: null,
    muted: false,
    best: 0,
    time: 0,
  };

  function say(who, text) {
    state.dialogue = { who, text };
    state.dialogueTimer = 6;
  }

  function objectiveDone(id) {
    const f = state.flags;
    switch (id) {
      case 'bicara': return f.metLastri;
      case 'koin': return f.hasKoin;
      case 'kunyit': return f.hasKunyit;
      case 'korek': return f.hasKorek;
      case 'kompor': return f.stoveLit;
      case 'laci': return f.hasResep;
      case 'telang': return f.hasTelang;
      case 'jamu': return f.hasJamu;
      case 'saji': return f.served;
      default: return false;
    }
  }

  function objectivesDoneCount() {
    return OBJECTIVES.filter((o) => objectiveDone(o.id)).length;
  }

  function nextObjective() {
    for (const o of OBJECTIVES) {
      if (!objectiveDone(o.id)) return o;
    }
    return null;
  }

  function addScore(points) {
    state.score += points;
  }

  function walkTo(x) {
    const clamped = Math.max(120, Math.min(1160, x));
    state.kirana.targetX = clamped;
    state.kirana.facing = clamped >= state.kirana.x ? 1 : -1;
  }

  function performAction(action) {
    const f = state.flags;
    const inv = inventory;
    // Talk to an NPC (queued from a click on the character).
    if (action.startsWith('talk:')) {
      return talkTo(action.slice(5));
    }
    // Travel.
    if (action.startsWith('goto:')) {
      const to = action.slice(5);
      if (SCENES[to]) {
        state.scene = to;
        state.kirana.x = to === 'dermaga' ? 1150 : 120;
        state.kirana.targetX = null;
        state.pending = null;
        state.dialogue = null;
        return { sound: 'splash' };
      }
      return {};
    }
    switch (action) {
      case 'basket':
        if (!f.hasKoin) {
          f.hasKoin = true;
          inv.add('koin');
          addScore(SCORE.step);
          say('Kirana', 'Koin perak! Pasti Nek Lastri menyimpannya di sini. (Tujuan 2/9 selesai)');
          return { sound: 'pickup' };
        }
        say('', narration('basketEmpty'));
        return {};
      case 'plank':
        if (!f.plankDone) {
          f.plankDone = true;
          f.hasSandal = true;
          f.hasKail = true;
          inv.add('sandal');
          inv.add('kail');
          say('Kirana', 'Di bawah papan ada sandal Dimas... dan kail pancing Pak Slamet!');
          return { sound: 'pickup' };
        }
        say('', narration('plankEmpty'));
        return {};
      case 'board':
        say('', narration('board'));
        return {};
      case 'kunyit':
        if (f.hasKunyit) {
          say('Bu Sari', 'Kunyitnya sudah kamu beli, Nak. Segar, kan?');
          return {};
        }
        if (inv.has('koin')) {
          inv.remove('koin');
          f.hasKunyit = true;
          inv.add('kunyit');
          addScore(SCORE.step);
          say('Bu Sari', 'Kunyit sekeping koin. Pilih yang paling kuning, Nak! (Tujuan 3/9 selesai)');
          return { sound: 'pickup' };
        }
        say('Bu Sari', 'Kunyit sekeping koin, Nak. Cari koin dulu di dermaga.');
        return {};
      case 'mango':
        say('', narration('mango'));
        return {};
      case 'scale':
        say('', narration('scale'));
        return {};
      case 'telangBasket':
        say('', narration('telangBasket'));
        return {};
      case 'lotus':
        say('', narration('lotus'));
        return {};
      case 'mortar': {
        if (f.hasJamu) {
          say('Kirana', 'Jamu Fajar sudah jadi. Sajikan ke Pak Darma!');
          return {};
        }
        if (inv.has('ramuan') && inv.has('telang')) {
          inv.remove('ramuan');
          inv.remove('telang');
          f.hasRamuan = false;
          f.hasJamu = true;
          inv.add('jamu');
          addScore(SCORE.step);
          say('Kirana', 'Bunga telang mewarnai ramuan jadi biru keemasan. Jamu Fajar jadi! (Tujuan 8/9 selesai)');
          return { sound: 'combine' };
        }
        if (inv.has('kunyit') && inv.has('jahe')) {
          inv.remove('kunyit');
          inv.remove('jahe');
          f.hasRamuan = true;
          inv.add('ramuan');
          say('Kirana', 'Kirana menumbuk kunyit dan jahe di lesung. Ramuan dasar siap!');
          return { sound: 'combine' };
        }
        say('', narration('mortarNeed'));
        return {};
      }
      case 'pot':
        say('', narration('pot'));
        return {};
      case 'bottles':
        say('', narration('bottles'));
        return {};
      case 'stove':
        if (f.stoveLit) {
          say('', narration('stoveHot'));
          return {};
        }
        if (inv.has('korek')) {
          inv.remove('korek');
          f.stoveLit = true;
          f.hasJahe = true;
          f.hasIkan = true;
          inv.add('jahe');
          inv.add('ikan');
          addScore(SCORE.step);
          say('Pak Budi', 'Kompor menyala! Ini jahe dan ikan asin untukmu, Nak. (Tujuan 5/9 selesai)');
          return { sound: 'success' };
        }
        say('', narration('stoveCold'));
        return {};
      case 'drawer':
        if (f.drawerOpen) {
          say('', narration('drawerOpen'));
          return {};
        }
        if (inv.has('kunci')) {
          inv.remove('kunci');
          f.drawerOpen = true;
          f.hasResep = true;
          inv.add('resep');
          addScore(SCORE.step);
          say('Kirana', 'Laci terbuka! Buku resep Nek Lastri ada di dalamnya! (Tujuan 6/9 selesai)');
          return { sound: 'success' };
        }
        say('', narration('drawerLocked'));
        return {};
      case 'cat':
        if (f.catFed) {
          say('', narration('catFed'));
          return {};
        }
        if (inv.has('ikan')) {
          inv.remove('ikan');
          f.catFed = true;
          f.hasKunci = true;
          inv.add('kunci');
          inv.add('kancing');
          addScore(SCORE.sideCat);
          say('Kirana', 'Kucing itu menjatuhkan kotak dari rak — ada kancing emas dan kunci laci di dalamnya! (+100)');
          return { sound: 'success' };
        }
        say('', narration('cat'));
        return {};
      case 'lantern':
        if (!f.hasKorek) {
          f.hasKorek = true;
          inv.add('korek');
          addScore(SCORE.step);
          say('Kirana', 'Korek api di bawah lentera! Pak Budi pasti membutuhkannya. (Tujuan 4/9 selesai)');
          return { sound: 'pickup' };
        }
        say('', narration('lanternEmpty'));
        return {};
      case 'net':
        if (f.netFixed) {
          say('Pak Slamet', 'Jala sudah rapi berkat kailmu, Nak.');
          return {};
        }
        if (inv.has('kail')) {
          inv.remove('kail');
          f.netFixed = true;
          f.hasTelang = true;
          inv.add('telang');
          addScore(SCORE.step + SCORE.sideNet);
          say('Pak Slamet', 'Jala terurai! Ini bunga telang dari rawa, untuk jamu Nek Lastri. (+75, Tujuan 7/9 selesai)');
          return { sound: 'success' };
        }
        say('', narration('net'));
        return {};
      default:
        return {};
    }
  }

  function talkTo(npcId) {
    const f = state.flags;
    const inv = inventory;
    if (npcId === 'lastri' && !f.metLastri) {
      f.metLastri = true;
      addScore(SCORE.step);
    }
    if (npcId === 'dimas' && f.hasSandal && !f.sandalDone) {
      f.sandalDone = true;
      inv.remove('sandal');
      inv.add('permen');
      addScore(SCORE.sideSandal);
      say('Dimas', 'Sandalku! Terima kasih, Kak! Ini permen jahe buat Kakak. (+50)');
      return { sound: 'success' };
    }
    if (npcId === 'darma' && f.hasJamu && !f.served) {
      inv.remove('jamu');
      f.served = true;
      state.won = true;
      const remain = Math.max(0, 1 - state.elapsed / TIME_LIMIT);
      state.timeBonus = Math.round(SCORE.timeBonusMax * remain);
      addScore(SCORE.step + state.timeBonus);
      say('Pak Darma', 'Jamu Fajar... segar sekali! Pasar terapung ini memang juara.');
      return { sound: 'bell', win: true };
    }
    const line = lineFor(npcId, f);
    say(line.who, line.text);
    return { sound: 'talk' };
  }

  function update(dt, pointer) {
    state.time += dt;
    const k = state.kirana;
    if (k.targetX !== null) {
      const dx = k.targetX - k.x;
      const step = WALK_SPEED * dt;
      if (Math.abs(dx) <= step) {
        k.x = k.targetX;
        k.targetX = null;
        k.moving = false;
        if (state.pending) {
          const action = state.pending;
          state.pending = null;
          return performAction(action.action);
        }
      } else {
        k.x += Math.sign(dx) * step;
        k.facing = Math.sign(dx);
        k.walkPhase += dt * 10;
        k.moving = true;
      }
    } else if (state.pending) {
      const action = state.pending;
      state.pending = null;
      return performAction(action.action);
    }
    if (state.dialogue && state.dialogueTimer > 0) {
      state.dialogueTimer -= dt;
      if (state.dialogueTimer <= 0) state.dialogue = null;
    }
    return {};
  }

  function tickTimer(dt) {
    state.elapsed += dt;
    if (state.elapsed >= TIME_LIMIT && !state.flags.timeUp) {
      state.flags.timeUp = true;
      say('Nek Lastri', 'Matahari sudah terbit! Bonus waktu hilang, tapi jamu tetap harus jadi.');
    }
  }

  /** Click on the playfield: NPC, hotspot, or open water to walk to. */
  function clickAt(x, y) {
    const scene = SCENES[state.scene];
    // NPCs first (they stand in front of hotspots).
    for (const npc of scene.npcs) {
      if (x >= npc.x - 55 && x <= npc.x + 55 && y >= scene.groundY - 190 && y <= scene.groundY) {
        walkTo(npc.x);
        state.pending = { action: `talk:${npc.id}`, x: npc.x };
        return { sound: 'click' };
      }
    }
    for (const hs of scene.hotspots) {
      if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) {
        if (hs.action.startsWith('goto:')) {
          return performAction(hs.action);
        }
        const cx = hs.x + hs.w / 2;
        walkTo(cx);
        state.pending = { action: hs.action, x: cx };
        return { sound: 'click' };
      }
    }
    // Open deck: walk there.
    if (y > 480 && y < 660) {
      walkTo(x);
      state.pending = null;
      return { sound: 'step' };
    }
    return {};
  }

  /** Which hotspot (if any) the pointer hovers, for the cursor label. */
  function hoverAt(x, y) {
    const scene = SCENES[state.scene];
    for (const npc of scene.npcs) {
      if (x >= npc.x - 55 && x <= npc.x + 55 && y >= scene.groundY - 190 && y <= scene.groundY) {
        return { kind: 'talk', label: npcLabel(npc.id) };
      }
    }
    for (const hs of scene.hotspots) {
      if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) {
        return { kind: hs.kind, label: hs.label };
      }
    }
    return null;
  }

  function npcLabel(id) {
    const names = {
      lastri: 'Nek Lastri', dimas: 'Dimas', sari: 'Bu Sari', ayu: 'Mbak Ayu',
      budi: 'Pak Budi', slamet: 'Pak Slamet', darma: 'Pak Darma',
    };
    return names[id] || id;
  }

  function reset() {
    state.scene = 'dermaga';
    state.kirana.x = 640;
    state.kirana.targetX = null;
    state.kirana.facing = 1;
    state.kirana.walkPhase = 0;
    state.kirana.moving = false;
    state.flags = freshFlags();
    state.dialogue = null;
    state.dialogueTimer = 0;
    state.score = 0;
    state.elapsed = 0;
    state.won = false;
    state.timeBonus = 0;
    state.pending = null;
    state.selectedItem = null;
    state.hint = null;
    inventory.clear();
  }

  function serialize() {
    return {
      scene: state.scene,
      x: state.kirana.x,
      flags: state.flags,
      inv: inventory.list(),
      score: state.score,
      elapsed: state.elapsed,
      best: state.best,
    };
  }

  function deserialize(data) {
    if (!data || typeof data !== 'object') return false;
    if (!SCENES[data.scene]) return false;
    state.scene = data.scene;
    state.kirana.x = typeof data.x === 'number' ? data.x : 640;
    state.flags = { ...freshFlags(), ...(data.flags || {}) };
    inventory.load(Array.isArray(data.inv) ? data.inv : []);
    state.score = data.score || 0;
    state.elapsed = data.elapsed || 0;
    state.best = data.best || 0;
    state.dialogue = null;
    state.pending = null;
    state.won = false;
    return true;
  }

  return {
    state,
    inventory,
    reset,
    update,
    tickTimer,
    clickAt,
    hoverAt,
    performAction,
    talkTo,
    say,
    objectiveDone,
    objectivesDoneCount,
    nextObjective,
    serialize,
    deserialize,
    hintText() {
      const next = nextObjective();
      if (!next) return 'Semua tujuan selesai! Sajikan jamu ke Pak Darma.';
      const hints = {
        bicara: 'Bicara dengan Nek Lastri di dermaga.',
        koin: 'Periksa keranjang tua di dermaga.',
        kunyit: 'Beli kunyit dari Bu Sari dengan koin.',
        korek: 'Cari korek api di bawah lentera, ujung dermaga.',
        kompor: 'Beri korek api ke Pak Budi di warung apung.',
        laci: 'Beri ikan asin ke kucing warung, lalu buka laci dengan kunci.',
        telang: 'Kail dari papan dermaga bisa membantu Pak Slamet mengurai jala.',
        jamu: 'Tumbuk kunyit dan jahe di lesung, lalu tambah bunga telang.',
        saji: 'Sajikan Jamu Fajar ke Pak Darma di perahu jamu.',
      };
      return hints[next.id] || next.text;
    },
  };
}
