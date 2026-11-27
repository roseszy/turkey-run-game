// The three stages of the escape: the farmyard, the barn, and the kitchen —
// each with its own look, hazards and pace. The run ends in the forest.
export const STAGES = [
  {
    id: 'farmyard',
    name: '1 · THE FARMYARD',
    blurb: 'Dawn on the farm. The farmer is coming — run!',
    length: 600, // metres
    baseSpeed: 260,
    spawnEvery: 1.25, // seconds between spawns, at base speed
  },
  {
    id: 'barn',
    name: '2 · THE BARN',
    blurb: 'Through the barn! Watch the low beams and rolling pots.',
    length: 600,
    baseSpeed: 300,
    spawnEvery: 1.15,
  },
  {
    id: 'kitchen',
    name: '3 · THE KITCHEN',
    blurb: 'The oven is hot and the knives are falling. Almost free!',
    length: 600,
    baseSpeed: 340,
    spawnEvery: 1.0,
  },
];

export const ESCAPE_DISTANCE = 1800; // metres: reach the forest and Tom is free

export function stageAt(distance) {
  let walked = 0;
  for (let i = 0; i < STAGES.length; i++) {
    walked += STAGES[i].length;
    if (distance < walked) return { stage: STAGES[i], index: i, into: distance - (walked - STAGES[i].length) };
  }
  return { stage: STAGES[STAGES.length - 1], index: STAGES.length - 1, into: STAGES[STAGES.length - 1].length };
}

export function speedAt(distance) {
  const { stage } = stageAt(distance);
  return Math.min(520, stage.baseSpeed + distance * 0.08);
}

export function spawnGapAt(distance) {
  const { stage } = stageAt(distance);
  return Math.max(0.62, stage.spawnEvery - distance * 0.00012);
}
