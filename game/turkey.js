// Tom the turkey: running, jumping, sliding and hiding. Physics live here;
// the drawing lives in art.js.
export const GROUND_Y = 470;
export const TURKEY_X = 170;

export function createTurkey() {
  return {
    x: TURKEY_X,
    y: GROUND_Y,
    vy: 0,
    grounded: true,
    sliding: false,
    slideTimer: 0,
    hiding: false,
    hideTimer: 0,
    invuln: 0,
    runPhase: 0,
  };
}

const JUMP_VELOCITY = -1050;
const GRAVITY = 2100;
const SLIDE_TIME = 0.55;

export function turkeyHitbox(t) {
  if (t.sliding) return { x: t.x - 36, y: t.y - 30, w: 78, h: 30 };
  return { x: t.x - 32, y: t.y - 78, w: 66, h: 78 };
}

export function updateTurkey(t, input, dt, sounds) {
  if (t.invuln > 0) t.invuln -= dt;
  if (t.hiding) {
    t.hideTimer -= dt;
    if (t.hideTimer <= 0) t.hiding = false;
    return;
  }

  if (input.jumpPressed && t.grounded) {
    t.vy = JUMP_VELOCITY;
    t.grounded = false;
    t.sliding = false;
    sounds.jump();
  }
  if (input.slidePressed && t.grounded && !t.sliding) {
    t.sliding = true;
    t.slideTimer = SLIDE_TIME;
    sounds.slide();
  }
  if (t.sliding) {
    t.slideTimer -= dt;
    if (t.slideTimer <= 0) t.sliding = false;
  }

  if (!t.grounded) {
    t.vy += GRAVITY * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y) {
      t.y = GROUND_Y;
      t.vy = 0;
      t.grounded = true;
    }
  }
  t.runPhase += dt;
}

export function startHide(t, seconds, sounds) {
  t.hiding = true;
  t.hideTimer = seconds;
  t.sliding = false;
  sounds.hide();
}
