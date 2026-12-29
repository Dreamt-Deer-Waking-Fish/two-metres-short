// Row-major indices. Distances use integer grid coordinates, so a receding
// side of a square is still one metre long after the drawing transform.
export const SIZE = 4;
export const GAP = 3 * SIZE + 2;
export const SPOOL = 16;
export const indices = Array.from({ length: SIZE ** 2 }, (_, i) => i);
export const xy = i => [i % SIZE, Math.floor(i / SIZE)];
const dirs = [
  // Neighbour, then the corresponding exposed edge in clockwise screen order.
  [0, -1, 0, 0, 1, 0], [1, 0, 1, 0, 1, 1],
  [0, 1, 1, 1, 0, 1], [-1, 0, 0, 1, 0, 0]
];
const key = (x, y) => x + ',' + y;
const edgeKey = edge => edge.join(',');
const onBoard = i => Number.isInteger(i) && i >= 0 && i < SIZE * SIZE;

export function adjacentCells(i) {
  const [x, y] = xy(i);
  return dirs.map(([dx, dy]) => [x + dx, y + dy])
    .filter(([col, row]) => col >= 0 && row >= 0 && col < SIZE && row < SIZE)
    .map(([col, row]) => row * SIZE + col);
}

export function connected(cells) {
  if (!cells.length || cells.some(i => !onBoard(i))) return false;
  const todo = [cells[0]], reached = new Set(todo);
  while (todo.length) {
    for (const next of adjacentCells(todo.pop())) {
      if (!reached.has(next) && cells.includes(next)) {
        todo.push(next);
        reached.add(next);
      }
    }
  }
  return reached.size === cells.length;
}

function trace(cells) {
  const occupied = new Set(cells.map(i => key(...xy(i))));
  const outgoing = new Map();
  for (const i of cells) {
    const [x, y] = xy(i);
    for (const [dx, dy, ax, ay, bx, by] of dirs) {
      if (occupied.has(key(x + dx, y + dy))) continue;
      outgoing.set(key(x + ax, y + ay), [x + ax, y + ay, x + bx, y + by]);
    }
  }
  // A 4 × 4 board with one vacancy has one loop, or an outer and an inner
  // loop. Neither configuration has a diagonal crossing.
  const loops = [];
  // Start immediately after an outside notch. At 16 m the two bare sides
  // are then visible inside the notch, even after an unsuccessful move.
  const vacancy = indices.find(i => !cells.includes(i));
  let start = '2,4';
  if (vacancy !== undefined) {
    const [x,y] = xy(vacancy);
    if (y === 0) start = key(x + 1, 0);
    else if (x === SIZE - 1) start = key(SIZE, y + 1);
    else if (y === SIZE - 1) start = key(x,SIZE);
    else if (x === 0) start = key(0,y);
  }
  while (outgoing.size) {
    let k = outgoing.has(start) ? start : outgoing.keys().next().value;
    const ring = [];
    while (outgoing.has(k)) {
      const edge = outgoing.get(k);
      outgoing.delete(k);
      ring.push(edge);
      k = key(edge[2], edge[3]);
    }
    loops.push(ring);
  }
  return loops;
}

export function measure(vacant = null) {
  if (vacant !== null && !onBoard(vacant)) throw new RangeError('Off-board vacancy');
  const cells = indices.filter(i => i !== vacant);
  const loops = trace(cells);
  const edges = loops.flat();
  return { cells, loops, edges, area: cells.length, perimeter: edges.length, joined: connected(cells) };
}

export const yesterday = measure();
export const today = measure(GAP);

export function move(from, to = GAP) {
  if (to !== GAP || !onBoard(from) || from === to) return null;
  const after = measure(from);
  return { ...after, from, to, fits: after.area === today.area && after.joined && after.perimeter <= SPOOL };
}

export function compare(a, b) {
  const unique = (first, second) => {
    const other = new Set(second.edges.map(edgeKey));
    return first.edges.filter(edge => !other.has(edgeKey(edge)));
  };
  return { lost: unique(a, b), added: unique(b, a) };
}

// Values stored in the learner's notes are locale-independent.
export const prediction = {
  less: ['Less than 16 m', '不到 16 米'],
  same: ['Exactly 16 m', '正好 16 米'],
  more: ['More than 16 m', '超过 16 米']
};
export const reason = {
  area: ['Less grass means less yarn.', '草地少了，用线也会少。'],
  span: ['The width and height stayed the same.', '整块地的长和宽没变。'],
  edge: ['I counted the edges at the gap.', '我数了缺口边上的线段。'],
  unsure: ['I’m still working it out.', '我还没想好。']
};
export const confidence = {
  guess: ['A guess', '我在猜'],
  likely: ['Fairly sure', '比较有把握'],
  sure: ['Very sure', '很确定']
};

export function record(state = {}, t) {
  const value = (dict, id) => Object.hasOwn(dict, id) ? t(...dict[id]) : '';
  const valid = move(state.solution ?? state.moved);
  return {
    answer: value(prediction, state.answer),
    reason: value(reason, state.reason),
    confidence: value(confidence, state.confidence),
    result: valid?.fits ? t('Moved a corner · 15 m², 16 m', '移动角格 · 15 m²，16 m')
      : state.locked ? t('Measured 18 m · repair unfinished', '量得 18 米 · 待修复') : ''
  };
}

export function preview() {
  return { step: 'wind', answer: 'less', reason: 'area', confidence: 'sure', locked: true, attempts: 0 };
}

export function demo() {
  return { ...preview(), step: 'fixed', moved: 0, solution: 0, attempts: 1, done: true };
}
