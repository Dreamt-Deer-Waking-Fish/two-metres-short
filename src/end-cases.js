/** A printable case code encodes exactly one claim and two examples. */
import {MAX_SIDE, judge, normalize, rectangles} from './math.js';

const validSize = x => Number.isInteger(x) && 1<=x && x<=MAX_SIDE;
const inside = (r,lo,hi) => Array.isArray(r) && r.length===2 && r.every(n=>validSize(n) && lo<=n && n<=hi);
export function validRule(s) {
  return !!s && validSize(s.lo) && validSize(s.hi) && s.lo<=s.hi
    && typeof s.strict === 'boolean' && inside(s.base,s.lo,s.hi);
}
export function validateCase(s) {
  if (!validRule(s)) return false;
  return ['support','counter'].every(key=>inside(s[key],s.lo,s.hi) &&
    judge(s.base,s[key],s.strict)===key);
}

export function optionsFor(s) {
  const out = {counter:[], support:[]};
  if (validRule(s)) for (const r of rectangles(s.lo,s.hi)) {
    out[judge(s.base,r,s.strict)]?.push(r);
  }
  return out;
}

export function solveCase(s, guess) {
  return validateCase(s) && inside(guess,s.lo,s.hi)
    && judge(s.base,guess,s.strict)==='counter';
}

// Eight 4-bit values plus one comparison bit fit into 33 bits. All arithmetic
// stays below Number.MAX_SAFE_INTEGER. This is for transcription, not secrecy.
const DIGITS='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const check=indices=>indices.reduce((n,v,i)=>n+v*(2*i+1),11)%32;
export function encodeCase(s) {
  if (!validateCase(s)) return null;
  let data = Number(s.strict);
  for (const k of [s.lo,s.hi,...normalize(s.base),...normalize(s.support),...normalize(s.counter)]) {
    data = 16*data+k;
  }
  const indices = [];
  for (let i=0;i<7;i++) { indices.unshift(data%32); data=Math.floor(data/32); }
  const body=[...indices,check(indices)].map(i=>DIGITS[i]).join('');
  return 'P1-'+body.slice(0,4)+'-'+body.slice(4);
}

export function decodeCase(code) {
  if (typeof code!=='string' || code.length>48) return null;
  const input=code.trim().toUpperCase().replace(/[\s-]/g,'');
  if (input.length!==10 || !input.startsWith('P1')) return null;
  const values=Array.from(input.slice(2),c=>DIGITS.indexOf(c));
  if (values.some(v=>v<0) || values[0]>7 || values[7]!==check(values.slice(0,7))) return null;
  let value=values.slice(0,7).reduce((n,v)=>n*32+v,0);
  const flat=[];
  for(let i=0;i<8;i++){flat.unshift(value%16);value=Math.floor(value/16);}
  const [lo,hi,b1,b2,s1,s2,c1,c2]=flat;
  const s={lo,hi,base:[b1,b2],strict:!!value,support:[s1,s2],counter:[c1,c2]};
  if (!validateCase(s) || encodeCase(s).replace(/-/g,'')!==input) return null;
  return s;
}

export function makeLink(baseHref,code) {
  const s=decodeCase(code);
  if (!s) return '';
  try {
    const url=new URL(baseHref);
    if (!['https:','http:'].includes(url.protocol)) return '';
    const out=new URL(url.pathname,url.origin);
    if(out.origin!==url.origin) return '';
    out.searchParams.set('puzzle',encodeCase(s));
    return out.toString();
  } catch { return ''; }
}
