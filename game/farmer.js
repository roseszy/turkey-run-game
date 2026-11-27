// The farmer: he chases Tom from behind, searches the bushes when Tom hides,
// and lunges when he gets close enough to grab. The gap in metres is the
// real health bar of the game — when it hits zero, Tom is caught.
export function createFarmer() {
  return {
    x: -40,
    y: 470,
    state: 'chase', // 'chase' | 'search' | 'lunge' | 'block'
    stateTimer: 0,
    lungeWarned: false,
    gap: 25, // metres behind Tom
  };
}

const MAX_GAP = 30;
const LUNGE_RANGE = 6;
const LUNGE_WARN_TIME = 0.7;

export function updateFarmer(f, state, dt, sounds) {
  if (f.state === 'search') {
    f.stateTimer -= dt;
    if (f.stateTimer <= 0) {
      f.state = 'chase';
      f.gap = Math.min(MAX_GAP, f.gap + 8);
    }
    return;
  }

  if (f.state === 'lunge') {
    f.stateTimer -= dt;
    if (f.stateTimer <= 0) {
      // The lunge lands: Tom escapes it only if he is in the air.
      if (state.turkey.grounded && !state.turkey.hiding) {
        state.loseHeart('The farmer grabbed Tom!');
        f.gap = 12;
      } else {
        state.addScore(50, 'Dodged the lunge!');
        f.gap = Math.min(MAX_GAP, f.gap + 5);
      }
      f.state = 'chase';
      f.lungeWarned = false;
    }
    return;
  }

  // Chase: a clean run slowly opens the gap again.
  if (state.turkey.grounded && !state.turkey.sliding) {
    f.gap = Math.min(MAX_GAP, f.gap + 1.2 * dt);
  }

  // Close enough to lunge.
  if (f.gap <= LUNGE_RANGE && !f.lungeWarned) {
    f.state = 'lunge';
    f.stateTimer = LUNGE_WARN_TIME;
    f.lungeWarned = true;
    sounds.alarm();
    state.flashMessage('HE IS RIGHT BEHIND YOU — JUMP!');
  }

  // Screen position: the farmer runs just off the left edge, closer as the gap shrinks.
  const shown = Math.max(0, (MAX_GAP - f.gap) / MAX_GAP);
  f.x = -50 + shown * 130;
}

// Called when Tom stumbles into something: the farmer gains ground.
export function farmerGains(f, metres) {
  f.gap = Math.max(0, f.gap - metres);
}

export function farmerSearches(f, seconds) {
  f.state = 'search';
  f.stateTimer = seconds;
  f.lungeWarned = false;
}
