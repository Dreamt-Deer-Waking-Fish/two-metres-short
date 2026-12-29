import test from 'node:test';
import assert from 'node:assert/strict';
import { GAP, SIZE, SPOOL, compare, connected, demo, indices, move, preview,
  record, today, yesterday } from '../src/field-core.js';
import { pointAt, updateTrace } from '../src/field-art.js';

const edgesAround = cells => {
  let pairs = 0;
  for (const i of cells) {
    for (const j of cells) {
      if (Math.abs(i % 4 - j % 4) + Math.abs((i >> 2) - (j >> 2)) === 1) pairs++;
    }
  }
  return 4 * cells.length - pairs;
};

test('Each measured metre corresponds to exactly one exposed unit edge', () => {
  for (const shape of [yesterday, today, ...today.cells.map(i => move(i))]) {
    assert.equal(shape.perimeter, edgesAround(shape.cells));
    const keys = new Set();
    for (const loop of shape.loops) loop.forEach(([x, y, a, b], i) => {
      assert.equal(Math.abs(x - a) + Math.abs(y - b), 1);
      assert.deepEqual([a,b], loop[(i+1) % loop.length].slice(0, 2));
      const key = [[x, y].join(), [a, b].join()].sort().join('/');
      assert.equal(keys.has(key), false);
      keys.add(key);
      const neighbours = shape.cells.filter(j =>
        Math.abs(2 * (j % 4) + 1 - x - a) + Math.abs(2 * (j >> 2) + 1 - y - b) === 1);
      assert.equal(neighbours.length, 1);
    });
  }
});

test('Original, notch and corner dimensions; 16 m of yarn stops inside the notch', () => {
  assert.deepEqual([SIZE, GAP, SPOOL], [4, 14, 16]);
  assert.deepEqual([yesterday.area, yesterday.perimeter], [16, 16]);
  assert.deepEqual([today.area, today.perimeter], [15, 18]);
  const delta = compare(yesterday, today);
  assert.deepEqual(delta.lost, [[3, 4, 2, 4]]);
  assert.equal(delta.added.length, 3);
  assert.deepEqual(today.edges.slice(SPOOL), [[3, 3, 2, 3], [2, 3, 2, 4]]);
  assert.deepEqual([move(0).area, move(0).perimeter], [15, 16]);
  assert.equal(compare(yesterday, move(0)).lost.length, 2);
  assert.equal(compare(yesterday, move(0)).added.length, 2);
});

test('All legal patches are tried, including interior holes and every corner', () => {
  const attempts = indices.map(i => move(i)).filter(Boolean);
  assert.equal(attempts.length, 15);
  assert.deepEqual(attempts.filter(a => a.fits).map(a => a.from), [0, 3, 12, 15]);
  assert.equal(attempts.filter(a => a.loops.length === 2 && a.perimeter === 20).length, 4);
  assert.equal(attempts.filter(a => a.loops.length === 1 && a.perimeter === 18).length, 7);
  for (const attempt of attempts) {
    assert.equal(attempt.area, 15);
    assert.equal(attempt.joined, true);
    assert.equal(attempt.cells.includes(attempt.from), false);
    assert.equal(attempt.cells.includes(attempt.to), true);
    const extra = compare(yesterday, attempt).added;
    for (const edge of attempt.edges.slice(SPOOL)) {
      assert.ok(extra.some(candidate => String(candidate) === String(edge)));
    }
  }
  for (const i of [-1, 1.5, 14, 16, '0', null, undefined, NaN]) assert.equal(move(i), null);
  assert.equal(move(0, 11), null);
  assert.equal(connected([0, 5]), false); // Diagonal contacts do not count.
  assert.equal(connected([3, 4]), false); // No row wrapping.
  assert.equal(connected([2, 3, 4, 5, 6]), true);
});

test('Restricting the destination to the notch does not hide any legal move', () => {
  // A connected replacement must touch at least one remaining patch. Search
  // even the one-cell rim beyond the board using independent 2D flood fill.
  const patches = today.cells.map(i => [i % 4, Math.floor(i / 4)]);
  const around = ([x, y]) => [[x+1, y], [x-1, y], [x, y+1], [x, y-1]];
  const successes = [];
  let connectedCount = 0;
  for (const removed of patches) {
    for (let x = -1; x <= 4; x++) for (let y = -1; y <= 4; y++) {
      if (patches.some(([a,b]) => x === a && y === b)) continue;
      const next = patches.filter(p => p !== removed);
      const region = new Set([...next, [x,y]].map(p => p.join()));
      const reached = new Set(), queue = [[x, y]];
      let fence = 0;
      while (queue.length) {
        const p = queue.pop();
        if (reached.has(p.join())) continue;
        reached.add(p.join());
        for (const q of around(p)) {
          if (region.has(q.join())) queue.push(q);
          else fence++;
        }
      }
      if (reached.size !== 15) continue;
      connectedCount++;
      if (fence <= 16) successes.push([removed, [x,y], fence]);
    }
  }
  assert.equal(connectedCount, 211);
  assert.deepEqual(successes, [[0,0], [3,0], [0,3], [3,3]].map(p => [p, [2,3], 16]));
});

test('The scrubber draws the stated length and depletes the bobbin at the same rate', () => {
  const attrs = {};
  const target = k => ({setAttribute: (name, value) => { attrs[k+name] = value; }});
  const board = {
    querySelector: target,
    querySelectorAll: query => [target(query)],
    classList: { toggle: (name, value) => { attrs[name] = value; } }
  };
  for (const original of [false,true]) {
    const shape = original ? yesterday : today;
    for (let d = 0; d <= SPOOL; d += .25) {
      updateTrace(board, d, original);
      const line = attrs['.fd-actual pathd'];
      const points = Array.from(line.matchAll(/[ML](\d+) (\d+)/g), m => m.slice(1).map(Number));
      const length = points.slice(1).reduce((sum,[x,y],i) =>
        sum + Math.hypot(x-points[i][0],y-points[i][1]),0);
      assert.equal(length,100*d);
      if (d) assert.deepEqual(points.at(-1), pointAt(shape.edges,d));
      assert.equal(Number(attrs['#fd-stock rectwidth'])/64, 1 - d/SPOOL);
      assert.equal(attrs['fd-arrived'], d===SPOOL);
    }
  }
  assert.deepEqual(pointAt(yesterday.edges,16), [200,400]);
  assert.deepEqual(pointAt(today.edges,16), [300,300]);
});

test('Teacher records preserve initial selections and distinguish demos from missing data', () => {
  const en = (a,b) => a, zh = (a,b) => b;
  const sample = preview();
  assert.deepEqual(record({}, en), {answer:'', reason:'', confidence:'', result:''});
  assert.match(record(sample,zh).result, /18/);
  assert.equal(record({...demo(),moved:1,step:'retry'},zh).result, record(demo(),zh).result);
  assert.deepEqual(record(demo(),en), {answer:'Less than 16 m',reason:'Less grass means less yarn.',confidence:'Very sure',result:'Moved a corner · 15 m², 16 m'});
  assert.equal(record({answer:'<button>', reason:'__proto__', confidence:'toString'}, en).answer, '');
});
