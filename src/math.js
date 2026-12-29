/**
 * The field notebook's integer rectangle model. Dimensions are in metres.
 * No display state, randomness, floating-point slopes or network dependencies.
 * The interactive search is deliberately bounded. A proof outside these
 * bounds needs a separate argument.
 */
export const MAX_SIDE = 15;
export const area = ([x, y]) => x * y;
export const perimeter = ([x, y]) => 2 * (x + y);
export const normalize = ([x, y]) => x < y ? [x, y] : [y, x];
export const same = ([x, y], [w, h]) => (x === w && y === h) || (x === h && y === w);

export function rectangles(lo = 1, hi = 8) {
  if (!Number.isInteger(lo) || !Number.isInteger(hi) || lo < 1 || hi > MAX_SIDE || lo > hi) {
    throw new RangeError(`Use integer bounds 1 ≤ low ≤ high ≤ ${MAX_SIDE}.`);
  }
  const shapes = [];
  for (let x = lo; x <= hi; x++) {
    for (let y = x; y <= hi; y++) shapes.push([x, y]);
  }
  return shapes;
}

// This is a directional test. A submitted rectangle must have a LONGER
// perimeter than the given base. An area tie disproves a strict increase.
export function judge(base, candidate, strict = true) {
  const delta = perimeter(candidate) - perimeter(base);
  if (delta < 0) return 'short';
  if (delta === 0) return 'tie';
  const gain = area(candidate) - area(base);
  return gain > 0 || (!strict && gain === 0) ? 'support' : 'counter';
}

// In the wall we start with unordered pairs. The two rectangles are
// interchangeable until we put the shorter fence first.
export function classify(x, y) {
  const d = perimeter(y) - perimeter(x);
  if (!d) return 'tie';
  const difference = (area(y) - area(x)) * Math.sign(d);
  return difference > 0 ? 'up' : difference < 0 ? 'down' : 'equal';
}

function match(a, b, mode) {
  if (mode === 'any') return true;
  if (mode === 'fixed') return a.some(side => b.includes(side));
  if (mode === 'similar') return a[0] * b[1] === a[1] * b[0];
  throw new RangeError('Unknown condition.');
}

export function pairs({ lo = 1, hi = 8, mode = 'any', base = null, exclude = null } = {}) {
  const shapes = rectangles(lo, hi);
  const list = [];
  for (let i = 0; i < shapes.length; i++) {
    for (let j = i + 1; j < shapes.length; j++) {
      let a = shapes[i], b = shapes[j];
      if (base && !same(a, base) && !same(b, base)) continue;
      if (exclude && (
        (same(a, exclude[0]) && same(b, exclude[1])) ||
        (same(b, exclude[0]) && same(a, exclude[1]))
      )) continue;
      if (!match(a, b, mode)) continue;
      if (perimeter(b) < perimeter(a)) [a, b] = [b, a];
      list.push({ a, b, kind: classify(a, b) });
    }
  }
  return list;
}

// First map size that contains the pair, then smallest perimeter gap,
// smallest absolute area gap, then lexicographic dimensions.
function compare(x, y) {
  return Math.max(x.a[1], x.b[1]) - Math.max(y.a[1], y.b[1])
    || (perimeter(x.b) - perimeter(x.a)) - (perimeter(y.b) - perimeter(y.a))
    || Math.abs(area(x.b) - area(x.a)) - Math.abs(area(y.b) - area(y.a))
    || x.a[0] - y.a[0] || x.a[1] - y.a[1] || x.b[0] - y.b[0] || x.b[1] - y.b[1];
}

export function search(options = {}) {
  const { strict = true } = options;
  const all = pairs(options);
  const counts = { up: 0, equal: 0, down: 0, tie: 0 };
  const failures = [];
  for (const pair of all) {
    counts[pair.kind]++;
    if (pair.kind === 'down' || (strict && pair.kind === 'equal')) failures.push(pair);
  }
  failures.sort(compare);
  return {
    pairs: all,
    counts,
    tested: all.length - counts.tie,
    total: all.length,
    failures,
    first: failures[0] ?? null,
  };
}
