// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between five
// screens: title, how-to, play, paused and victory.
//
// ?seed=N fixes the random pattern. ?shot=cover|dermaga|warung|victory (with
// &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.
import { BEST_KEY, SAVE_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { ACTION_HINT, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import { createWorld, SCREEN_HOWTO, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './world.js';
import { createRenderer, DLG_BOX, hudHitHowto, hudHitOver, hudHitPaused, hudHitPlay, hudHitTitle } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped, not replayed. */
const MAX_FRAME = 0.25;
/** Autosave every 5 seconds of play. */
const SAVE_EVERY = 5;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readJson(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be off (private windows): the game still plays this visit.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  renderer.resize();
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, world, null, { x: 0, y: 0, inside: false }, false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = 0;
  try {
    best = Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    best = 0;
  }
  world.state.best = best;
  const savedData = readJson(SAVE_KEY);
  const hasSave = !!savedData;
  let accumulator = 0;
  let last = performance.now();
  let saveTimer = 0;
  let started = false;

  function announce(message) {
    status.textContent = message;
  }

  function saveGame() {
    if (!started) return;
    const data = world.serialize();
    data.best = world.state.best;
    writeJson(SAVE_KEY, data);
  }

  function saveBest() {
    if (world.state.score > world.state.best) {
      world.state.best = world.state.score;
      writeJson(BEST_KEY, world.state.best);
    }
  }

  function startGame(fresh) {
    if (fresh) {
      world.reset();
      world.state.best = best;
    } else if (savedData) {
      world.reset();
      world.deserialize(savedData);
      world.state.best = best;
    }
    world.state.best = best;
    screen = SCREEN_PLAY;
    started = true;
    saveTimer = 0;
    audio.unlock();
    audio.startMusic();
    announce('Bermain. Klik untuk berjalan, klik orang dan benda untuk berinteraksi.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    saveBest();
    saveGame();
    announce(`Jamu Fajar tersaji. Skor ${world.state.score}. Terbaik ${world.state.best}.`);
  }

  function applySound(result) {
    if (!result) return;
    if (result.sound === 'pickup') audio.pickup();
    else if (result.sound === 'talk') audio.talk();
    else if (result.sound === 'success') audio.success();
    else if (result.sound === 'combine') audio.combine();
    else if (result.sound === 'splash') audio.splash();
    else if (result.sound === 'bell') audio.bell();
    else if (result.sound === 'step') audio.step();
    else if (result.sound === 'click') audio.click();
    if (result.win) endGame();
  }

  function handlePlayClick(click) {
    const { x, y } = click;
    if (world.state.dialogue) {
      // A click inside the dialogue box only dismisses it. A click elsewhere
      // dismisses the line AND acts — a line must never swallow the next move.
      const inBox = x >= DLG_BOX.x && x <= DLG_BOX.x + DLG_BOX.w && y >= DLG_BOX.y && y <= DLG_BOX.y + DLG_BOX.h;
      world.state.dialogue = null;
      world.state.hint = null;
      if (inBox) return;
    }
    const hud = hudHitPlay(x, y, world.state, world);
    if (hud) {
      if (hud.type === 'pause') {
        screen = SCREEN_PAUSED;
        announce('Jeda.');
      } else if (hud.type === 'mute') {
        world.state.muted = !world.state.muted;
        audio.setEnabled(!world.state.muted);
      } else if (hud.type === 'hint') {
        world.state.hint = world.hintText();
        audio.click();
      } else if (hud.type === 'nav') {
        applySound(world.performAction(`goto:${hud.scene}`));
      } else if (hud.type === 'inventory') {
        const items = world.inventory.list();
        const id = items[hud.index];
        if (!id) return;
        if (world.state.selectedItem === null) {
          world.state.selectedItem = id;
          audio.click();
        } else if (world.state.selectedItem === id) {
          world.state.selectedItem = null;
        } else {
          const first = world.state.selectedItem;
          world.state.selectedItem = null;
          const result = world.inventory.combine(first, id);
          if (result.result) {
            if (result.result === 'ramuan') world.state.flags.hasRamuan = true;
            if (result.result === 'jamu') {
              world.state.flags.hasJamu = true;
              world.state.flags.hasRamuan = false;
              world.state.score += 100;
            }
            world.say('Kirana', result.text);
            audio.combine();
          } else {
            world.say('Kirana', result.error);
            audio.click();
          }
        }
      }
      return;
    }
    applySound(world.clickAt(x, y));
  }

  function handleClick(click) {
    audio.unlock();
    if (screen === SCREEN_TITLE) {
      const hit = hudHitTitle(click.x, click.y, hasSave);
      if (!hit) return;
      if (hit.type === 'play') startGame(true);
      else if (hit.type === 'continue') startGame(false);
      else if (hit.type === 'howto') screen = SCREEN_HOWTO;
      return;
    }
    if (screen === SCREEN_HOWTO) {
      if (hudHitHowto(click.x, click.y)) screen = SCREEN_TITLE;
      return;
    }
    if (screen === SCREEN_PAUSED) {
      const hit = hudHitPaused(click.x, click.y);
      if (!hit) return;
      if (hit.type === 'resume') screen = SCREEN_PLAY;
      else if (hit.type === 'restart') startGame(true);
      else if (hit.type === 'title') {
        saveGame();
        screen = SCREEN_TITLE;
      }
      return;
    }
    if (screen === SCREEN_OVER) {
      const hit = hudHitOver(click.x, click.y);
      if (!hit) return;
      if (hit.type === 'again') startGame(true);
      else if (hit.type === 'title') screen = SCREEN_TITLE;
      return;
    }
    handlePlayClick(click);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    accumulator += dt;
    last = now;
    const click = input.takeClick();
    if (click) handleClick(click);
    const actions = input.takeActions();
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Jeda.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Bermain.');
      }
    }
    if (actions & ACTION_HINT && screen === SCREEN_PLAY) {
      world.state.hint = world.hintText();
    }
    if (actions & ACTION_MUTE) {
      world.state.muted = !world.state.muted;
      audio.setEnabled(!world.state.muted);
    }
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP) {
        const result = world.update(STEP, input.pointer());
        applySound(result);
        world.tickTimer(STEP);
        accumulator -= STEP;
        if (screen !== SCREEN_PLAY) break;
      }
      saveTimer += dt;
      if (saveTimer >= SAVE_EVERY) {
        saveTimer = 0;
        saveGame();
      }
    } else {
      accumulator = 0;
    }
    const hover = screen === SCREEN_PLAY ? world.hoverAt(input.pointer().x, input.pointer().y) : null;
    canvas.style.cursor = hover ? 'pointer' : 'default';
    renderer.draw(world.state, screen, world, hover, input.pointer(), hasSave);
  }

  window.addEventListener('resize', () => renderer.resize());
  renderer.resize();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Jeda.');
    }
  });
  announce('Pasar Terapung Fajar. Klik untuk mulai.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
