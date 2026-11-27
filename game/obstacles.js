// Obstacles and pickups: what spawns in each stage, how they move, and what
// happens when Tom hits one. Collision boxes are deliberately a little
// forgiving, so a narrow escape stays fair.
import { chance, pick, range } from './rng.js';
import { GROUND_Y } from './turkey.js';

// width / height of each solid obstacle's hitbox, relative to its x and the ground.
const SIZES = {
  fence: { w: 56, h: 60, top: 60 },
  haybale: { w: 56, h: 48, top: 48 },
  branch: { w: 84, h: 96, top: 96, slideOnly: true },
  mud: { w: 80, h: 10, top: 10, slow: true },
  knife: { w: 24, h: 60, top: 60, falls: true },
  oven: { w: 92, h: 104, top: 104 },
  pot: { w: 44, h: 40, top: 40 },
  farmerBlock: { w: 46, h: 118, top: 118 },
};

// Which obstacles each stage throws at Tom, with weights.
const STAGE_TABLES = {
  farmyard: [
    ['fence', 3], ['haybale', 3], ['mud', 2], ['branch', 2],
  ],
  barn: [
    ['fence', 2], ['haybale', 2], ['branch', 3], ['mud', 2], ['pot', 2],
  ],
  kitchen: [
    ['oven', 3], ['knife', 3], ['pot', 2], ['branch', 1], ['farmerBlock', 1],
  ],
};

export function pickObstacleKind(rng, stage) {
  const table = STAGE_TABLES[stage] || STAGE_TABLES.farmyard;
  let total = 0;
  for (const [, weight] of table) total += weight;
  let roll = rng() * total;
  for (const [kind, weight] of table) {
    roll -= weight;
    if (roll <= 0) return kind;
  }
  return table[0][0];
}

export function spawnObstacle(state, kind, x) {
  const size = SIZES[kind];
  const ob = {
    type: kind,
    x: x === undefined ? 1000 : x,
    y: GROUND_Y - size.top,
    w: size.w,
    h: size.h,
    hit: false,
    passed: false,
    roll: 0,
    vy: 0,
  };
  if (kind === 'knife') {
    ob.y = -80;
    ob.vy = 0;
    ob.fallDelay = range(state.rng, 0.15, 0.5);
  }
  state.obstacles.push(ob);
  return ob;
}

export function spawnPickup(state, x, kind) {
  state.pickups.push({
    kind: kind || (chance(state.rng, 0.12) ? 'feather' : chance(state.rng, 0.15) ? 'pie' : 'corn'),
    x,
    y: pick(state.rng, [GROUND_Y - 120, GROUND_Y - 60, GROUND_Y - 190]),
    taken: false,
  });
}

export function spawnBush(state) {
  state.bushes.push({ x: 1000, used: false });
}

function hitboxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function obstacleHitbox(ob) {
  const size = SIZES[ob.type];
  if (ob.type === 'branch') {
    // Only the low branch itself hurts: sliding under it is safe.
    return { x: ob.x - 6, y: GROUND_Y - 96, w: ob.w + 6, h: 22 };
  }
  if (ob.type === 'mud') {
    return { x: ob.x, y: GROUND_Y - 10, w: ob.w, h: 10 };
  }
  if (ob.type === 'knife') {
    return { x: ob.x - 2, y: ob.y, w: 28, h: 60 };
  }
  return { x: ob.x + 4, y: GROUND_Y - size.top, w: ob.w - 8, h: size.top };
}

export function updateObstacles(state, dt) {
  const speed = state.speed;
  for (const ob of state.obstacles) {
    ob.x -= speed * dt;
    if (ob.type === 'pot') ob.roll += dt * 6;
    if (ob.type === 'knife') {
      if (ob.fallDelay > 0) {
        ob.fallDelay -= dt;
      } else {
        ob.vy += 2400 * dt;
        ob.y += ob.vy * dt;
        if (ob.y > GROUND_Y - 62) {
          ob.y = GROUND_Y - 62;
          ob.vy = 0;
          ob.stuck = true;
        }
      }
    }
    // Passed cleanly: small score reward, and the farmer falls a little behind.
    if (!ob.passed && ob.x + ob.w < 170 - 40) {
      ob.passed = true;
      if (!ob.hit) state.addScore(10, '');
    }
  }
  state.obstacles = state.obstacles.filter((ob) => ob.x > -160);

  for (const p of state.pickups) p.x -= speed * dt;
  state.pickups = state.pickups.filter((p) => p.x > -40 && !p.taken);

  for (const b of state.bushes) b.x -= speed * dt;
  state.bushes = state.bushes.filter((b) => b.x > -120);
}

export function checkCollisions(state, sounds) {
  const t = state.turkey;
  const box = {
    x: t.sliding ? t.x - 36 : t.x - 24,
    y: t.sliding ? t.y - 28 : t.y - 74,
    w: t.sliding ? 76 : 48,
    h: t.sliding ? 28 : 74,
  };
  if (t.hiding || t.invuln > 0) return;

  for (const ob of state.obstacles) {
    if (ob.hit) continue;
    const hb = obstacleHitbox(ob);
    if (!hitboxesOverlap(box, hb)) continue;

    if (ob.type === 'mud') {
      // Mud does not hurt: it slows Tom and the farmer gains ground.
      if (!ob.slowed) {
        ob.slowed = true;
        state.inMud = true;
        state.flashMessage('MUD! The farmer gains on you!');
        sounds.stumble();
      }
      continue;
    }
    ob.hit = true;
    if (ob.type === 'farmerBlock') {
      state.loseHeart('The farmer cornered Tom with his pitchfork!');
    } else if (ob.type === 'knife') {
      state.loseHeart('A carving knife nicked Tom!');
    } else if (ob.type === 'oven') {
      state.loseHeart('Tom singed his tail on the oven!');
    } else {
      state.loseHeart('Tom tripped over the ' + ob.type + '!');
    }
    state.farmerGains(4);
    sounds.stumble();
    t.invuln = 1.2;
    state.shake = 0.35;
  }

  // Pickups.
  for (const p of state.pickups) {
    if (p.taken) continue;
    const pb = { x: p.x - 14, y: p.y - 16, w: 28, h: 32 };
    if (hitboxesOverlap(box, pb)) {
      p.taken = true;
      if (p.kind === 'corn') {
        state.addScore(25, '+25 corn!');
        sounds.pickup();
      } else if (p.kind === 'feather') {
        state.addScore(100, '+100 golden feather!');
        sounds.feather();
      } else {
        state.addScore(50, '+50 pumpkin pie!');
        state.heal();
        sounds.pickup();
      }
    }
  }
}

export function mudSlows(state) {
  // True while Tom is standing in a mud patch.
  const t = state.turkey;
  for (const ob of state.obstacles) {
    if (ob.type !== 'mud') continue;
    if (t.x + 20 > ob.x && t.x - 20 < ob.x + ob.w && t.grounded) return true;
  }
  return false;
}
