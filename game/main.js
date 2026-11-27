// Tom's Great Escape — the game loop, the state machine, input and the
// deterministic screenshot shots. The world, the art and the sounds live in
// their own modules; this file wires them together.
import { mulberry32, range, chance } from './rng.js';
import { SoundBank } from './audio.js';
import { drawBackground, drawObstacle, drawBush, drawPickup, drawTurkey, drawFarmer } from './art.js';
import { createTurkey, updateTurkey, startHide, GROUND_Y } from './turkey.js';
import { createFarmer, updateFarmer, farmerGains, farmerSearches } from './farmer.js';
import {
  pickObstacleKind, spawnObstacle, spawnPickup, spawnBush,
  updateObstacles, checkCollisions, mudSlows,
} from './obstacles.js';
import { stageAt, speedAt, spawnGapAt, ESCAPE_DISTANCE } from './stages.js';
import { drawTitle, drawHUD, drawCaught, drawEscaped } from './screens.js';

const W = 960;
const H = 540;
const BEST_KEY = 'tomsGreatEscapeBest';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function loadBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(score) {
  try {
    window.localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // Storage may be unavailable; the best score is a nicety, not the game.
  }
}

function createState(seed) {
  const sounds = new SoundBank();
  const state = {
    screen: 'title', // 'title' | 'play' | 'caught' | 'escaped'
    time: 0,
    distance: 0,
    score: 0,
    bonusScore: 0,
    hearts: 3,
    best: loadBest(),
    speed: 260,
    inMud: false,
    shake: 0,
    spawnTimer: 1.4,
    bushTimer: 3,
    pendingBlock: false,
    bannerTimer: 0,
    bannerText: '',
    bannerSub: '',
    flashTimer: 0,
    flashText: '',
    caughtReason: '',
    stageIndex: 0,
    stageName: '1 · THE FARMYARD',
    turkey: createTurkey(),
    farmer: createFarmer(),
    obstacles: [],
    pickups: [],
    bushes: [],
    leaves: [],
    popups: [],
    events: [],
    trace: [],
    sounds,
    rng: mulberry32(seed || 1),
  };

  state.addScore = function (points, label) {
    state.bonusScore += points;
    if (label) {
      state.popups.push({ text: label, x: state.turkey.x + 40, y: state.turkey.y - 110, life: 1.2 });
    }
  };

  state.flashMessage = function (text) {
    state.flashText = text;
    state.flashTimer = 1.6;
  };

  state.showBanner = function (text, sub) {
    state.bannerText = text;
    state.bannerSub = sub;
    state.bannerTimer = 2.4;
  };

  state.heal = function () {
    state.hearts = Math.min(3, state.hearts + 1);
  };

  state.farmerGains = function (metres) {
    farmerGains(state.farmer, metres);
  };

  state.loseHeart = function (reason) {
    if (state.screen !== 'play') return;
    state.hearts -= 1;
    state.events.push({ at: state.time.toFixed(2), reason, hearts: state.hearts, distance: Math.floor(state.distance) });
    if (state.hearts <= 0) {
      state.caughtReason = reason;
      endRun(state, 'caught');
    }
  };

  return state;
}

function newRun(state) {
  // Reset the run in place, on the same object: the state's helper methods
  // (addScore, loseHeart, ...) close over this object, so replacing it
  // with a fresh one would silently break them.
  state.screen = 'play';
  state.time = 0;
  state.distance = 0;
  state.score = 0;
  state.bonusScore = 0;
  state.hearts = 3;
  state.speed = 260;
  state.inMud = false;
  state.shake = 0;
  state.spawnTimer = 1.4;
  state.bushTimer = 3;
  state.pendingBlock = false;
  state.bannerTimer = 0;
  state.bannerText = '';
  state.bannerSub = '';
  state.flashTimer = 0;
  state.flashText = '';
  state.caughtReason = '';
  state.stageIndex = 0;
  state.stageName = '1 · THE FARMYARD';
  state.turkey = createTurkey();
  state.farmer = createFarmer();
  state.obstacles = [];
  state.pickups = [];
  state.bushes = [];
  state.leaves = [];
  state.popups = [];
  state.events = [];
  state.trace = [];
  state.rng = mulberry32(1);
  state.sounds.ensure();
  state.sounds.startMusic();
  state.sounds.gobble();
}

function endRun(state, how) {
  state.screen = how;
  state.sounds.stopMusic();
  if (how === 'caught') {
    state.sounds.caught();
  } else {
    state.sounds.escaped();
    state.score = Math.floor(state.distance * 10) + state.bonusScore;
  }
  if (state.score > state.best) {
    state.best = state.score;
    saveBest(state.best);
  }
}

function nearestBush(state) {
  let best = null;
  for (const b of state.bushes) {
    if (Math.abs(b.x - state.turkey.x) < 130 && (!best || Math.abs(b.x - state.turkey.x) < Math.abs(best.x - state.turkey.x))) {
      best = b;
    }
  }
  return best;
}

function update(state, input, dt) {
  state.time += dt;
  if (state.shake > 0) state.shake -= dt;

  // Popups and timers.
  for (const pop of state.popups) {
    pop.life -= dt;
    pop.y -= 30 * dt;
  }
  state.popups = state.popups.filter((pop) => pop.life > 0);
  if (state.bannerTimer > 0) state.bannerTimer -= dt;
  if (state.flashTimer > 0) state.flashTimer -= dt;

  if (state.screen !== 'play') return;

  // Hide: only inside a bush, and only once per bush.
  if (input.hidePressed) {
    const bush = nearestBush(state);
    if (bush && !bush.used && state.turkey.grounded) {
      bush.used = true;
      startHide(state.turkey, 1.6, state.sounds);
      farmerSearches(state.farmer, 1.6);
      state.flashMessage('Hidden! The farmer is searching…');
    }
  }

  updateTurkey(state.turkey, input, dt, state.sounds);

  // While Tom hides, the world holds its breath: the farmer searches.
  const frozen = state.turkey.hiding || state.farmer.state === 'search';
  if (!frozen) {
    const { stage, index } = stageAt(state.distance);
    if (index !== state.stageIndex) {
      state.stageIndex = index;
      state.stageName = stage.name;
      state.showBanner(stage.name, stage.blurb);
      // The farmer corners Tom at every stage door — but only once the
      // screen is clear, so the block never lands on top of another hazard.
      state.pendingBlock = true;
      state.sounds.alarm();
    }
    state.stageName = stage.name;

    state.speed = speedAt(state.distance);
    state.inMud = mudSlows(state);
    const effectiveSpeed = state.inMud ? state.speed * 0.55 : state.speed;
    if (state.inMud) {
      state.farmer.gap = Math.max(0, state.farmer.gap - 2.5 * dt);
    }
    state.distance += (effectiveSpeed * dt) / 12;
    state.score = Math.floor(state.distance * 10) + state.bonusScore;

    // Spawning: keep at least one full jump (about 1 s of running) plus a
    // 200 px runway between hazards, so a landing is never instantly
    // another jump. Spawning pauses while the cornering farmer is due or
    // on screen, so he never arrives on top of another hazard.
    state.spawnTimer -= dt;
    const blockComing = state.pendingBlock || state.obstacles.some((ob) => ob.type === 'farmerBlock');
    if (state.spawnTimer <= 0 && !blockComing) {
      const kind = pickObstacleKind(state.rng, stage.id);
      spawnObstacle(state, kind);
      if (chance(state.rng, 0.45)) spawnPickup(state, 1080);
      state.spawnTimer = Math.max(
        spawnGapAt(state.distance) * range(state.rng, 0.85, 1.25),
        1.0 + 200 / state.speed,
      );
    }
    state.bushTimer -= dt;
    if (state.bushTimer <= 0) {
      spawnBush(state);
      state.bushTimer = range(state.rng, 5, 9);
    }

    // The cornering farmer waits for a clear screen, then steps in.
    if (state.pendingBlock && !state.obstacles.some((ob) => ob.x > 500)) {
      spawnObstacle(state, 'farmerBlock', 1150);
      state.pendingBlock = false;
      state.spawnTimer = 2.2;
    }

    updateObstacles(state, dt);
    checkCollisions(state, state.sounds);

    // Ambient falling leaves in the farmyard.
    if (stage.id === 'farmyard' && state.leaves.length < 36 && chance(state.rng, 0.25)) {
      state.leaves.push({
        x: range(state.rng, 0, W), y: -10,
        vx: range(state.rng, -24, -8), vy: range(state.rng, 26, 55),
        rot: range(state.rng, 0, Math.PI * 2), size: range(state.rng, 4, 8),
        color: ['#c96a1e', '#e8b13c', '#d94f2b'][Math.floor(state.rng() * 3)],
      });
    }
  }

  for (const leaf of state.leaves) {
    leaf.x += leaf.vx * dt;
    leaf.y += leaf.vy * dt;
    leaf.rot += dt * 2;
  }
  state.leaves = state.leaves.filter((leaf) => leaf.y < H + 12);

  updateFarmer(state.farmer, state, dt, state.sounds);

  // Caught: the farmer closed the gap, or Tom ran out of hearts.
  if (state.farmer.gap <= 0 && state.screen === 'play') {
    state.caughtReason = 'The farmer ran Tom down!';
    endRun(state, 'caught');
  }

  // Escaped: 1800 m, through the kitchen door and into the forest.
  if (state.distance >= ESCAPE_DISTANCE && state.screen === 'play') {
    state.distance = ESCAPE_DISTANCE;
    state.bonusScore += 500; // escape bonus
    state.score = Math.floor(state.distance * 10) + state.bonusScore;
    endRun(state, 'escaped');
  }
}

function render(state) {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate(range(state.rng, -4, 4) * state.shake, range(state.rng, -3, 3) * state.shake);
  }
  const { stage } = stageAt(Math.min(state.distance, ESCAPE_DISTANCE - 1));
  const scroll = state.distance * 12;
  drawBackground(ctx, state.screen === 'escaped' ? 'farmyard' : stage.id, scroll, state.time, W, H);

  if (state.screen === 'title') {
    drawTitle(ctx, state, state.time);
    ctx.restore();
    return;
  }

  // Leaves drift over the world.
  for (const leaf of state.leaves) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(leaf.rot);
    ctx.fillStyle = leaf.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, leaf.size, leaf.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const b of state.bushes) drawBush(ctx, b.x, GROUND_Y);
  for (const p of state.pickups) drawPickup(ctx, p, state.time);
  for (const ob of state.obstacles) {
    if (ob.type === 'farmerBlock') {
      drawFarmer(ctx, { x: ob.x + 20, y: GROUND_Y, state: 'lunge', }, state.time);
    } else {
      drawObstacle(ctx, ob, state.time);
    }
  }

  // The farmer runs behind Tom, at the left edge when the gap is small.
  if (state.screen !== 'escaped') drawFarmer(ctx, state.farmer, state.time);

  // Tom, or just his tail feathers when he is hiding in a bush.
  if (state.turkey.hiding) {
    const bush = nearestBush(state);
    if (bush) {
      ctx.save();
      ctx.translate(bush.x, GROUND_Y - 30);
      ctx.fillStyle = '#c96a1e';
      ctx.beginPath(); ctx.ellipse(-8, -14, 7, 14, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d94f2b';
      ctx.beginPath(); ctx.ellipse(6, -16, 7, 14, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  } else {
    drawTurkey(ctx, state.turkey, state.time);
  }

  if (state.screen === 'play') drawHUD(ctx, state);
  if (state.screen === 'caught') drawCaught(ctx, state);
  if (state.screen === 'escaped') drawEscaped(ctx, state);
  ctx.restore();
}

// ------------------------------------------------------------ auto-player
// Plays the game for the ?shot=play screenshot: jump over what is coming,
// slide under low branches. Also doubles as a smoke test that the game
// is winnable without a human at the keyboard.
function autoInput(state) {
  const input = { jumpPressed: false, slidePressed: false, hidePressed: false };
  const t = state.turkey;
  if (!t.grounded || t.hiding) return input;
  // A lunge warning means jump now: being airborne when it lands dodges it.
  if (state.farmer.state === 'lunge') {
    input.jumpPressed = true;
    return input;
  }
  let nearest = null;
  for (const ob of state.obstacles) {
    if (ob.x > t.x - 10 && ob.x < t.x + 300 && (!nearest || ob.x < nearest.x)) nearest = ob;
  }
  if (!nearest) return input;
  const distance = nearest.x - t.x;
  // In mud the turkey runs at 0.55x speed, so the jump covers less ground:
  // judge the jump from the effective speed, not the full speed.
  const effectiveSpeed = state.inMud ? state.speed * 0.55 : state.speed;
  if (nearest.type === 'branch') {
    if (distance < 150) {
      input.slidePressed = true;
      state.trace.push({ t: +state.time.toFixed(2), action: 'slide', ob: 'branch', dist: Math.round(distance) });
    }
  } else if (nearest.type !== 'mud') {
    // Jump so the arc is still high at the obstacle's far edge: the far
    // edge must lie within 78% of the jump's range, or the turkey's box
    // grazes the top corner of a tall obstacle (oven, farmer) on the way down.
    const jumpRange = effectiveSpeed * 1.0;
    if (distance + nearest.w <= jumpRange * 0.78) {
      input.jumpPressed = true;
      state.trace.push({ t: +state.time.toFixed(2), action: 'jump', ob: nearest.type, dist: Math.round(distance), speed: Math.round(effectiveSpeed) });
    }
  }
  return input;
}

// Runs the auto-player for a number of seconds from a fresh run and reports
// what happened. A development helper, used to check the game is winnable.
function simulate(seconds) {
  const state = window.__game.state;
  if (state.screen === 'title') newRun(state);
  const dt = 1 / 60;
  const steps = Math.floor(seconds * 60);
  for (let step = 0; step < steps; step++) {
    update(state, autoInput(state), dt);
    if (state.screen !== 'play') break;
  }
  return {
    screen: state.screen,
    hearts: state.hearts,
    distance: Math.floor(state.distance),
    score: state.score,
    stage: state.stageName,
    events: state.events,
    trace: state.trace,
  };
}

// ------------------------------------------------------------ shot mode
// ?shot=start|play|end&seed=N renders one fixed frame, deterministically,
// for the screenshots. No loop runs in shot mode.
function renderShot(shot, seed) {
  const state = createState(seed);
  window.__game = { state, simulate };
  if (shot === 'start') {
    state.time = 0.6;
    render(state);
    return;
  }
  if (shot === 'end') {
    state.screen = 'escaped';
    state.distance = ESCAPE_DISTANCE;
    state.score = 2480;
    state.best = 2480;
    state.hearts = 2;
    state.time = 0.6;
    render(state);
    return;
  }
  // play: simulate ten seconds of running with the auto-player, then stage
  // the chase so the farmer is visible at the left edge.
  state.screen = 'play';
  state.sounds.muted = true;
  const dt = 1 / 60;
  for (let step = 0; step < 600; step++) {
    update(state, autoInput(state), dt);
    if (state.screen !== 'play') break;
  }
  state.screen = 'play';
  state.farmer.gap = 10;
  state.farmer.x = 30;
  state.time = 10;
  render(state);
}

// ------------------------------------------------------------------ input
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

if (shot) {
  renderShot(shot, seed);
} else {
  const state = createState(1);
  window.__game = { state, simulate };
  const input = { jumpPressed: false, slidePressed: false, hidePressed: false };

  function pressJump() {
    if (state.screen === 'title') {
      newRun(state);
    } else if (state.screen === 'play') {
      input.jumpPressed = true;
    } else {
      newRun(state);
    }
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      event.preventDefault();
      pressJump();
    } else if (event.code === 'ArrowDown' || event.code === 'KeyS') {
      event.preventDefault();
      input.slidePressed = true;
    } else if (event.code === 'KeyH') {
      input.hidePressed = true;
    } else if (event.code === 'KeyM') {
      state.sounds.setMuted(!state.sounds.muted);
    } else if (event.code === 'KeyR' || event.code === 'Enter') {
      if (state.screen !== 'title') newRun(state);
    }
  });

  canvas.addEventListener('mousedown', (event) => {
    event.preventDefault();
    state.sounds.ensure();
    pressJump();
  });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    update(state, input, dt);
    input.jumpPressed = false;
    input.slidePressed = false;
    input.hidePressed = false;
    render(state);
    requestAnimationFrame(frame);
  }
  render(state);
  requestAnimationFrame(frame);
}
