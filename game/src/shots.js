// The screenshot scenes behind ?shot=cover|dermaga|warung|victory. Each one plays the
// real rules forward from a fresh world — the same performAction / talkTo calls a
// click makes — so the frame is what real play looks like, and the same seed
// always gives the same frame. The cover is the busiest late-game moment: the jamu
// boat with Pak Darma waiting, four inventory items, and 8 of 9 objectives done.
import { lineFor } from './dialogue.js';
import { SCREEN_OVER, SCREEN_PLAY } from './world.js';

/** The full puzzle chain, in story order, as the rule calls a click would make. */
const FULL_CHAIN = [
  'talk:lastri', 'basket', 'plank', 'kunyit', 'lantern',
  'stove', 'cat', 'drawer', 'net', 'mortar', 'mortar',
];

function playChain(world, steps) {
  for (const step of steps) world.performAction(step);
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'dermaga') {
    playChain(world, ['talk:lastri', 'basket']);
    world.state.scene = 'dermaga';
    world.state.kirana.x = 440;
    world.state.elapsed = 60;
    const line = lineFor('lastri', world.state.flags);
    world.say(line.who, line.text);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'warung') {
    playChain(world, ['talk:lastri', 'basket', 'plank', 'kunyit', 'lantern', 'stove', 'cat']);
    world.state.scene = 'warung';
    world.state.kirana.x = 700;
    world.state.elapsed = 5 * 60;
    const line = lineFor('budi', world.state.flags);
    world.say(line.who, line.text);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'victory') {
    playChain(world, FULL_CHAIN);
    world.state.scene = 'jamu';
    world.state.kirana.x = 700;
    world.performAction('talk:darma');
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  // Default: the cover — late game at the jamu boat, Jamu Fajar ready.
  playChain(world, FULL_CHAIN);
  world.state.scene = 'jamu';
  world.state.kirana.x = 580;
  world.state.elapsed = 8 * 60;
  const line = lineFor('darma', world.state.flags);
  world.say(line.who, line.text);
  return { screen: SCREEN_PLAY, best: 0 };
}
