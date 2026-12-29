/**
 * Pure scoring for the two independent transfer tasks.
 * Edge bits go clockwise from north. The field is five columns by three rows.
 */
const STEPS = [[0,-1],[1,0],[0,1],[-1,0]];
export const CUTS = [[2,2],[0,2]];
export const baseFence = 2 * (5 + 3);
export const scaleRules = Object.freeze({positive:'k > 0',gte:'k ≥ 1',gt:'k > 1'});
export const ribbonEquation = ({label,product}) => `4 m × ${label} = ${product} m`;
export const targets = CUTS.map(([x,y]) => {
  const mask = STEPS.reduce((m, [dx,dy], i) =>
    x+dx >= 0 && x+dx < 5 && y+dy >= 0 && y+dy < 3 ? m | (1 << i) : m, 0);
  const added = STEPS.filter((_, i) => mask & (1 << i)).length;
  const removed = 4-added;
  return {mask,added,removed,delta:added-removed};
});

export function scoreCuts({ forecasts, edges }) {
  return targets.map(({mask,delta}, i) => {
    const predicted = forecasts[i] === delta;
    const marked = edges[i] === mask;
    return { predicted, marked, correct: predicted && marked };
  });
}

// Accept decimal notation and fractions without evaluating user expressions.
// Comparing numerator and denominator keeps 1, 0.999... and 1.000... distinct.
export function factor(raw) {
  if (typeof raw !== 'string' || raw.length > 48) return null;
  const clean = raw.normalize('NFKC').trim().replace(',', '.').replace('⁄','/').replace(/\s*\/\s*/g,'/');
  const frac = /^\+?(\d{1,16})\/(\d{1,16})$/.exec(clean);
  const dec = /^\+?(?:(\d{1,16})(?:\.(\d{0,16}))?|\.(\d{1,16}))$/.exec(clean);
  if (!frac && !dec) return null;
  const tail = dec?.[2] ?? dec?.[3] ?? '';
  let n = BigInt(frac ? frac[1] : (dec[1] || '0') + tail);
  let d = BigInt(frac ? frac[2] : '1' + '0'.repeat(tail.length));
  if (!n || !d) return null;
  let a=n, b=d;
  while (b !== 0n) [a,b] = [b,a%b];
  n /= a; d /= a;
  const rational = (p,q) => {
    let i=p, j=q;
    while (j !== 0n) [i,j]=[j,i%j];
    p/=i; q/=i;
    if (q===1n) return String(p);
    // Prefer terminating, compact decimals. Never round an exact fraction to 1.
    if (10000n%q===0n) return (p/q).toString()+'.'+(p%q*10000n/q).toString().padStart(4,'0').replace(/0+$/,'');
    return p+'/'+q;
  };
  return {label: clean.replace(/^\+/,''), product: rational(4n*n,d),
    relation:n===d?'same':n<d?'less':'more', value:Number(n)/Number(d)};
}
export function scoreScale({multiplier, rule}) {
  const measurement = factor(multiplier);
  const refuted = !!measurement && measurement.relation !== 'more';
  const repaired = rule === 'gt';
  return {measurement, refuted, repaired, correct:refuted && repaired};
}

// Preserve the first answer separately. Trying again never erases a learner's
// initial reasoning. The record stores only selections, never a DOM fragment.
export function commitCut(s) {
  const attempt = {forecasts:[...s.forecasts],edges:[...s.edges]};
  if (attempt.forecasts.length !== 2 || !attempt.forecasts.every(n=>[-2,0,2].includes(n))
      || attempt.edges.length !== 2 || !attempt.edges.every(n=>Number.isInteger(n) && n>=0 && n<16)) return false;
  s.cutFirst ??= attempt;
  s.cutLast = attempt;
  s.cutTries = (s.cutTries || 0)+1;
  return true;
}
export function commitScale(s) {
  const measurement=factor(s.multiplier);
  if (!measurement || !Object.hasOwn(scaleRules,s.rule)) return false;
  const attempt = {multiplier:measurement.label, rule:s.rule};
  s.scaleFirst ??= attempt;
  s.scaleLast = attempt;
  s.scaleTries = (s.scaleTries || 0)+1;
  s.done = Boolean(s.cutFirst);
  return true;
}
