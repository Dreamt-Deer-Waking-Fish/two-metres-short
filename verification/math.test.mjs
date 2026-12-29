import test from 'node:test';
import assert from 'node:assert/strict';
import {MAX_SIDE, area, perimeter, normalize, same, rectangles, classify, judge, search} from '../src/math.js';

const counts = [
  // Smallest side, largest side, more area, same area, less area, same perimeter
  [1, 8, 572, 6, 18, 34],
  [3, 8, 195, 1, 1, 13],
  [4, 8, 98, 0, 0, 7],
  [4, 9, 196, 1, 0, 13],
  [4, 10, 353, 2, 1, 22]
];

test('the wall and every unrolled map reconcile all unordered pairs', () => {
  for (const [lo, hi, up, equal, down, tie] of counts) {
    const shapes = rectangles(lo, hi);
    const n = hi - lo + 1;
    assert.equal(shapes.length, n * (n + 1) / 2);
    assert.equal(new Set(shapes.map(String)).size, shapes.length);
    for (const strict of [true, false]) {
      const result = search({lo, hi, strict});
      assert.deepEqual(result.counts, {up, equal, down, tie});
      assert.equal(result.total, shapes.length * (shapes.length - 1) / 2);
      assert.equal(result.tested, result.total - tie);
      assert.equal(result.failures.length, strict ? equal + down : down);
    }
  }
});

test('the directed challenge accepts all valid plots, in either orientation', () => {
  const square = [4,4];
  const answers = strict => rectangles().filter(r => judge(square,r,strict)==='counter');
  assert.deepEqual(answers(true), [[1,8],[2,7],[2,8]]);
  assert.deepEqual(answers(false), [[1,8],[2,7]]);
  for (const r of answers(true)) {
    assert.equal(judge(square,[r[1],r[0]]),'counter');
    assert.equal(judge(r,square),'short');
  }
  assert.equal(judge(square,[2,6]),'tie');
  assert.equal(judge(square,[4,5]),'support');
  assert.deepEqual(rectangles(3,8).filter(r=>judge([5,5],r)==='counter'), [[3,8]]);
  assert.equal(classify([8,2],square),'equal');
  assert.equal(classify([6,2],square),'tie');
  assert.equal(classify([7,2],square),'down');
  assert.equal(classify([2,7],[2,8]),'up');
});

test('the first exception is recomputed when the rule changes', () => {
  const base = {lo:4,hi:8};
  assert.equal(search(base).first,null);
  assert.deepEqual(search({...base,hi:9}).first,{a:[6,6],b:[4,9],kind:'equal'});
  assert.equal(search({...base,hi:9,strict:false}).first,null);
  assert.deepEqual(search({...base,hi:10,strict:false}).first,{a:[6,7],b:[4,10],kind:'down'});
  const middle = search({lo:3,hi:8});
  assert.deepEqual(middle.failures,[
    {a:[4,6],b:[3,8],kind:'equal'},
    {a:[5,5],b:[3,8],kind:'down'}
  ]);
  assert.deepEqual(search({lo:3,hi:8,base:[5,5]}).first, middle.failures[1]);
  assert.deepEqual(search({lo:3,hi:8,exclude:[[8,3],[6,4]]}).first, middle.failures[1]);
  assert.equal(search({lo:3,hi:8,base:[5,5],exclude:[[5,5],[8,3]]}).first,null);
});

test('arbitrary conditions count shared sides, exact ratios and skipped pairs only once', () => {
  for (const [mode, expected] of [['fixed',224],['similar',38]]) {
    const result = search({mode});
    assert.deepEqual(result.counts,{up:expected,down:0,tie:0,equal:0});
  }
  // The 2 m side can switch from long to short. Rotation must not affect validity.
  assert.ok(search({mode:'fixed'}).pairs.some(p=>same(p.a,[1,2]) && same(p.b,[2,7])));
  assert.ok(search({mode:'similar'}).pairs.some(p=>same(p.a,[3,2]) && same(p.b,[6,4])));
  for(const omitted of [[1,8],[2,7],[2,8]]) {
    const result = search({exclude:[[...omitted].reverse(),[4,4]]});
    assert.equal(result.total,629);
    assert.equal(result.tested,595);
    assert.equal(result.failures.length,23);
    assert.ok(result.pairs.every(p=>!same(p.a,[4,4]) || !same(p.b,omitted)));
  }
  for (const options of [{lo:7,hi:7},{lo:4,hi:8,base:[2,5]},{lo:4,hi:8,mode:'similar',base:[5,7]}]) {
    const result = search(options);
    assert.equal(result.tested,0);
    assert.equal(result.first,null);
  }
});

// Independent oracle: start with oriented footprints, deduplicate them, then
// compare every ordered pair by the two sums. Never call the model for labels,
// pair selection, tie handling or ranking.
function reference(lo,hi) {
  const plots = new Map();
  for(let i=lo;i<=hi;i++) for(let j=lo;j<=hi;j++) {
    const side = [i,j].sort((a,b)=>a-b);
    plots.set(side.join('/'),{side, sum:i+j, product:i*j});
  }
  const counts = {up:0, equal:0, down:0, tie:0};
  const failures = [];
  for(const a of plots.values()) for(const b of plots.values()) {
    if(a===b || a.sum>b.sum) continue;
    if(a.sum===b.sum) {counts.tie+=0.5; continue;}
    const areaChange=b.product-a.product;
    if(areaChange>0) { counts.up++; continue; }
    const kind=areaChange===0?'equal':'down';
    counts[kind]++;
    const key=[Math.max(...a.side,...b.side),b.sum-a.sum,Math.abs(areaChange),...a.side,...b.side]
      .map(n=>String(n).padStart(3,'0')).join('');
    failures.push({pair:{a:a.side,b:b.side,kind},key});
  }
  return {counts,failures:failures.sort((a,b)=>a.key.localeCompare(b.key)).map(item=>item.pair)};
}

test('all 120 ranges agree with an independent oriented-pair oracle including rank ties', () => {
  assert.equal(MAX_SIDE,15);
  for(let lo=1;lo<=MAX_SIDE;lo++) for(let hi=lo;hi<=MAX_SIDE;hi++) {
    const expected=reference(lo,hi);
    const result=search({lo,hi});
    assert.deepEqual(result.counts,expected.counts);
    assert.deepEqual(result.failures,expected.failures);
    const weak=search({lo,hi,strict:false});
    assert.deepEqual(weak.failures,expected.failures.filter(p=>p.kind==='down'));
    const ids=new Set();
    for(const {a,b,kind} of result.pairs) {
      assert.ok(a[0]<=a[1] && b[0]<=b[1]);
      assert.ok(perimeter(a)<=perimeter(b));
      assert.equal(classify(b,a),kind);
      ids.add([String(a),String(b)].sort().join('|'));
    }
    assert.equal(ids.size,result.total);
  }
});

test('the three strips and the teacher extension match the geometry', () => {
  for(const n of [5,6,7]) {
    const square=[n,n], changed=[n-2,n+3];
    assert.equal(area(changed)-area(square),n-6);
    assert.equal(perimeter(changed)-perimeter(square),2);
  }
  for(let t=2;t<=32;t++) {
    const n=t*(t+1)-1;
    const square=[n,n], changed=[n-t,n+t+1];
    assert.equal(changed[0],t*t-1);
    assert.equal(area(changed),area(square)-1);
    assert.equal(perimeter(changed)-perimeter(square),2);
  }
});

test('invalid bounds fail early and the input dimensions stay intact', () => {
  for (const [lo,hi] of [[0,1],[1,16],[8,7],[1.2,4],[3,NaN],[null,7]]) {
    assert.throws(()=>rectangles(lo,hi),RangeError);
  }
  assert.throws(()=>search({mode:'invalid'}),RangeError);
  const dimensions=Object.freeze([7,2]);
  assert.deepEqual(normalize(dimensions),[2,7]);
  assert.deepEqual(dimensions,[7,2]);
});
