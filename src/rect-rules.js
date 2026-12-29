import {MAX_SIDE, area, judge, normalize, perimeter, same, search} from './math.js';

export const defaultRule = () => ({ lo:4, hi:8, mode:'any', strict:true, base:null, exclude:null });
export const dims = r => r[0]+' × '+r[1];
export const boundsOK = n => Number.isInteger(n) && n >= 1 && n <= MAX_SIDE;
const rectangle = value => Array.isArray(value) && value.length === 2 && value.every(boundsOK);
const validPair = value => Array.isArray(value) && value.length === 2 && value.every(rectangle);
const samePair = (a,b) => validPair(a) && validPair(b) &&
  ((same(a[0],b[0]) && same(a[1],b[1])) || (same(a[1],b[0]) && same(a[0],b[1])));

export function settings(source = {}) {
  const {lo,hi,mode,strict,base,exclude} = source || {};
  const lower=boundsOK(lo)?lo:4;
  return {
    lo: lower,
    hi: boundsOK(hi) && hi >= lower ? hi : Math.max(8,lower),
    mode: ['fixed','similar'].includes(mode) ? mode : 'any',
    strict: strict !== false,
    base: rectangle(base) ? normalize(base) : null,
    exclude: validPair(exclude) ? exclude.map(normalize) : null
  };
}

export function savedPair(rect = {}) {
  const r = rect?.example;
  return rectangle(r) && r.every(n=>n<=8) && judge([4,4],r)==='counter' ?
    [[4,4],normalize(r)] : null;
}
export const excluded = (rule,pair) => samePair(rule.exclude,pair);
export const unrestricted = r => r.mode==='any' && !r.base && !r.exclude;
export const route = r => unrestricted(r) && r.lo===4;

// A bookmark identifies a mathematical pair, never a position in a list.
// Changing the admissible pairs or the claim invalidates the bookmark.
export function bookmark(rule, item) {
  return {rule:settings(rule), pair:[normalize(item.a), normalize(item.b)]};
}

export function viewedIndex(rule, result, saved) {
  if (!saved?.rule || !validPair(saved.pair) ||
      JSON.stringify(settings(rule))!==JSON.stringify(settings(saved.rule))) return 0;
  const found=result.failures.findIndex(p=>samePair(saved.pair,[p.a,p.b]));
  return Math.max(0,found);
}

// Test the very same conditions with the omission lifted. A skipped area
// tie can break a strict claim and satisfy a weak one. A pair can also be
// outside the current bounds or excluded by another condition already.
function omission(rule, result) {
  if (!rule.exclude) return null;
  const full=search({...rule,exclude:null});
  if (full.total===result.total) return 'outside';
  if (full.tested===result.tested) return 'tie';
  return full.failures.length>result.failures.length ? 'counter' : 'support';
}

// A successful pair is a sample of what we tested. Choose one that the
// learner can see clearly. For failures, always use the model's ranking.
export function examine(rule) {
  const result=search(rule);
  const sample = result.first ||
    result.pairs.find(p=>p.kind==='equal') ||
    result.pairs.find(p=>same(p.a,[5,5]) && same(p.b,[4,7])) ||
    result.pairs.find(p=>p.kind!=='tie') || null;
  return { ...result, sample, skipped:omission(rule,result) };
}

export function checkResult(rule) {
  const r = settings(rule);
  const {tested,failures,first,counts} = search(r);
  return {
    ...r, tested,
    breaks:failures.length,
    kind: first?.kind || (tested?'fit':'empty'),
    a: first?.a ?? null, b: first?.b ?? null,
    ties: counts.tie
  };
}

export function remember(s) {
  const current=checkResult(s);
  const history=Array.isArray(s.history)?s.history:[];
  if (JSON.stringify(history.at(-1))===JSON.stringify(current)) return;
  s.history=[...history.slice(-39),current];
  s.tests=(Number.isSafeInteger(s.tests)?s.tests:0) + 1;
}

export const describeMode = (m,t) => m==='fixed' ? t('Shared side','固定一条边') :
  m==='similar' ? t('Same shape','保持相似') : t('All rectangles','所有长方形');

export const sideRange = (lo,hi,t) => t(`Whole metres · ${lo}–${hi} m`,`边长取整米 · ${lo}–${hi} 米`);
export const rotationNote = t => t('Rotations count once.','旋转后只计一次。');

export function describe(rule,t) {
  const parts=[sideRange(rule.lo,rule.hi,t), describeMode(rule.mode,t)];
  if (rule.base) parts.push(t('with ','含 ')+dims(rule.base));
  if (rule.exclude) parts.push(t('skip ','排除 ')+rule.exclude.map(dims).join(' / '));
  return parts.join(' · ');
}

export function skipNote(skipped,t) {
  if(skipped==='counter') return t('The skipped pair still breaks the original rule.',
    '如果把排除的那一对放回来，原来的规律依然不成立。');
  if(skipped==='support') return t('The skipped pair also fits this rule.','被排除的那一对也符合这条规律。');
  if(skipped==='outside') return t('The skipped pair was already outside these conditions.',
    '排除的那一对本来就不在这些条件内。');
  if(skipped==='tie') return t('The skipped pair has equal fence lengths.','被排除的那一对周长相同。');
  return '';
}

export function verdict(result,t) {
  if(!result.sample) return t('No pair with different fence lengths remains. Try changing a condition.',
    '没有周长不同的地块对。请扩大范围或移除一个条件。');
  const {a,b}=result.sample;
  const change=area(b)-area(a), extra=perimeter(b)-perimeter(a);
  if (result.first && change===0) {
    return t(`The fence grew by ${extra} m. Both cover ${area(a)} m². “More” fails even when the areas tie.`,
      `围栏多了 ${extra} 米，面积都是 ${area(a)} 平方米。“一定更大”连平手也不允许。`);
  }
  if (result.first) {
    return t(`${extra} m more yarn, ${-change} m² less grass. This pair breaks the rule.`,
      `围栏多了 ${extra} 米，草地少了 ${-change} 平方米。这一对就能推翻猜想。`);
  }
  const n=result.tested;
  if (result.skipped==='counter' || result.skipped==='support') {
    return t(n===1?'The remaining pair fits. ':`The remaining ${n} pairs fit. `,
      `余下 ${n} 对都符合规律。`)+skipNote(result.skipped,t);
  }
  const checked=t(n===1?'The only tested pair fits. ':`All ${n} tested pairs fit. `,
    `检验的 ${n} 对都符合规律。`);
  return checked+(skipNote(result.skipped,t) ||
    t('This proves the rule only for this map.','这次穷举只证明了当前地图内的规律。'));
}
