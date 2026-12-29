import {artURL} from './assets.js'
import { GAP, SPOOL, compare, yesterday, today, xy } from './field-core.js';

// Draw everything on the same paper plane. Each square is exactly 100 × 100,
// including the drag targets and the route of the measuring cord.
export const plane = 'matrix(1 -.063 .105 .84 66 74)';
const cellPos = i => xy(i).map(n => n * 100);
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const path = edges => edges.map(([x,y,a,b], i) => {
  const next = edges[i - 1];
  const move = !i || next[2] !== x || next[3] !== y;
  return (move ? `M${x * 100} ${y * 100}` : '') + `L${a * 100} ${b * 100}`;
}).join('');
const stamp = (name,x,y,angle = 0,scale = 1) =>
  `<use href="#fd-${name}" transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"/>`;

// Seeded positions prevent the appliqué from changing shape on each turn.
function random(i) {
  let s = 38713 * i + 32811;
  return max => {
    s = (s * 16807) % 2147483647;
    return Math.floor(max * s / 2147483647);
  };
}
function daisy(id, petals, fill, light, centre) {
  return `<g id="fd-${id}"><ellipse rx="10" ry="9" cy="3.5" fill="#305421" opacity=".4"/>
    ${repeat(petals, i => `<g transform="rotate(${i*360/petals})">
      <ellipse cx="0" cy="-6" rx="${10/(petals/2)}" ry="5.5" fill="${fill}" stroke="#593821" stroke-opacity=".18" stroke-width=".7"/>
      <path d="M-1.5 -10 Q-2 -7 0 -4" stroke="${light}" stroke-width="1.7" opacity=".8" stroke-linecap="round" fill="none"/></g>`)}
    <circle r="4.4" fill="#8d4b15"/><circle r="4" cy="-.9" fill="${centre}"/>
    <path d="M-2.5-2.2A3 3 0 0 1 .3-3.3" stroke="#fff4ad" stroke-width="1.5" stroke-linecap="round" fill="none"/>
  </g>`;
}
const definitions = `
  <linearGradient id="fd-coir" x1="0" x2="0.12" y1="0" y2="1">
    <stop offset="0" stop-color="#b97640"/><stop offset=".66" stop-color="#8f562a"/><stop offset="1" stop-color="#6f3e24"/>
  </linearGradient>
  <linearGradient id="fd-wall" x1="0" x2=".06" y1="0" y2="1">
    <stop offset="0" stop-color="#759941"/><stop offset="1" stop-color="#446822"/>
  </linearGradient>
  <linearGradient id="fd-pad" x1=".08" x2=".55" y1="0" y2="1">
    <stop offset="0" stop-color="#fff9a6" stop-opacity=".31"/><stop offset=".28" stop-color="#e3f690" stop-opacity=".06"/>
    <stop offset=".86" stop-color="#264d22" stop-opacity=".03"/><stop offset="1" stop-color="#233c10" stop-opacity=".29"/>
  </linearGradient>
  <linearGradient id="fd-warm" x1="0" x2=".24" y1="0" y2="1">
    <stop offset="0" stop-color="#ffcf7d"/><stop offset=".5" stop-color="#eaaa52"/><stop offset="1" stop-color="#a15d2d"/>
  </linearGradient>
  <linearGradient id="fd-pegwood">
    <stop offset="0" stop-color="#80502b"/><stop offset=".25" stop-color="#e4a752"/><stop offset=".7" stop-color="#bc7838"/><stop offset="1" stop-color="#693c1c"/>
  </linearGradient>
  <linearGradient id="fd-butter" x1="0" x2=".5" y1="0" y2="1">
    <stop offset="0" stop-color="#ffdd82"/><stop offset="1" stop-color="#eca525"/>
  </linearGradient>
  <pattern id="fd-meadow" patternUnits="userSpaceOnUse" width="268" height="268">
    <rect width="268" height="268" fill="#94bc58"/>
    <image href="${artURL('grass')}" width="268" height="268"/>
  </pattern>
  <pattern id="fd-braid" patternUnits="userSpaceOnUse" width="8.4" height="8.4">
    <rect width="8.4" height="8.4" fill="#e43a23"/>
    <path d="M-2 2L2 -2 M-2 10.4L10.4 -2 M6.4 10.4L10.4 6.4" stroke="#981f12" stroke-width="1.9"/>
    <path d="M-2 4L4 -2 M0 10.4L10.4 0 M8.4 10.4L10.4 8.4" stroke="#ff7040" stroke-width="1.8"/>
  </pattern>
  <filter id="fd-dusk" x="-30%" y="-30%" width="160%" height="180%" color-interpolation-filters="sRGB">
    <feGaussianBlur stdDeviation="8"/>
  </filter>
  <filter id="fd-contact" x="-15%" y="-15%" width="130%" height="145%">
    <feGaussianBlur stdDeviation="2.25"/>
  </filter>
  <g id="fd-peg">
    <ellipse cy="3" cx="5" rx="10.5" ry="8.6" fill="#542a0d" opacity=".23"/>
    <path d="M-6.6 -12L-6.8 3Q-1 9 6.6 3L6.7 -12Z" fill="url(#fd-pegwood)" stroke="#5d341d" stroke-width="1.1"/>
    <path d="M-3.7-9L-3.7 1M3-7Q1 -4 2 1" stroke="#603920" stroke-width=".9" opacity=".45" fill="none"/>
    <ellipse cy="-12" rx="6.7" ry="5.8" fill="#f9cb7a" stroke="#7c421c" stroke-width="1.5"/>
    <ellipse cy="-12" rx="3.7" ry="3" fill="none" stroke="#c88231" stroke-width="1.2"/>
    <path d="M-5-14 Q-3-18 1-16" stroke="#ffe6a9" stroke-width="1.6" fill="none"/>
  </g>
  <g id="fd-blades">
    <path d="M-7 0Q-6-4 1-4Q11-4 8 1L2 4Z" fill="#315b20" opacity=".22"/>
    <path d="M0 0Q-5 -9 -10 -7Q-10 -3 0 0M1 1Q-3 -8 2 -12Q4 -6 1 1" fill="#4e7c32" stroke="#486c26" stroke-width=".8"/>
    <path d="M1 1Q5 -10 10 -6Q7 -1 1 1" fill="#d6e982" stroke="#61872c" stroke-width=".8"/>
    <path d="M-8-6L-3-2M1-8L.5-4" fill="none" stroke="#a7cb5b" stroke-width="1.4" stroke-linecap="round"/>
  </g>
  <g id="fd-leaf">
    <path d="M0 0Q-17-7 -12-17Q-1-18 0 0" fill="#366428" stroke="#3b5c20" stroke-width="1.5"/>
    <path d="M0 0Q-4-10 -12-17Q-1-18 0 0" fill="#709b31"/>
    <path d="M-1-2L-9-14" stroke="#a4bf60" fill="none" stroke-width="1"/>
  </g>
  ${daisy('daisy',7,'#fff3d4','#fffdf0','#ffc235')}
  ${daisy('poppy',5,'#db4528','#ff924b','#733522')}
  ${daisy('buttercup',5,'#ffc142','#fff09d','#e27623')}
  <g id="fd-speck" class="fd-ladybug">
    <ellipse cx="3" cy="4" rx="7.5" ry="7" fill="#1d4209" opacity=".36"/>
    <circle cy="-5" r="4.6" fill="#40281b"/><ellipse rx="6.2" ry="6.8" fill="#e04024" stroke="#533423" stroke-width="1.2"/>
    <path d="M0 -6L0 6" stroke="#533423" fill="none" stroke-width="1"/>
    <path d="M-3 -2h.2M-2 2h.2M2.6 -2h.2M2.9 2h.2" stroke="#43271f" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M-4.7 -3Q-3-5 -1.5-5" stroke="#ffa687" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  </g>
`;

const flowers = {
  0: [['leaf',39,66,5],['leaf',38,66,118,.9],['daisy',41,56,-12,1.24],['buttercup',65,48,16,.75],['daisy',53,73,4,.7]],
  2: [['speck',64,65,-33]],
  3: [['leaf',58,49,60],['poppy',61,47,10,1.12],['daisy',43,57,-25,.8],['buttercup',64,70,20,.55]],
  5: [['leaf',63,62,20],['buttercup',62,56,20,.94],['buttercup',42,48,2,.67]],
  7: [['daisy',43,73,-16,.82]],
  8: [['leaf',48,42,3,.9],['poppy',41,38,32,.83],['buttercup',60,38,35,.58]],
  10:[['leaf',40,46,-10,.91],['leaf',40,46,135,.84],['daisy',42,36,3,1.14],['daisy',60,49,10,.72]],
  12:[['daisy',60,63,32,.66],['buttercup',46,74,14,.7]],
  13:[['speck',35,35,44,.86]],
  15:[['leaf',55,55,19,1.03],['leaf',55,55,131,.9],['buttercup',44,48,30,.95],['daisy',64,56,-4,1]]
};

const patchColours = ['#a8cb58','#89b852','#9fc353','#74a850','#80ab48','#acc353','#79af4e','#b7c860',
  '#abc655','#7ab359','#b7c958','#83b35c','#79a64d','#a9c16a','#9bba5b','#afc853'];
const turf = 'M9 1 Q29 2 48 1T90 1Q99 1 99 10Q98 23 99 48T99 90Q99 99 90 99Q77 98 46 99T9 99Q1 99 1 90Q0 69 1 44T1 9Q1 1 9 1Z';
function patch(i) {
  const rand = random(i);
  const shift = -90 * rand(4);
  // The lower layers remain visible along the south and west banks.
  const soil = `
    <path d="M1 40H99V111Q99 120 90 120H6Q-1 119 -1 109Z" fill="url(#fd-coir)" stroke="#623c22" stroke-width="1.4"/>
    <path d="M1 87V106Q1 115 10 115H90Q98 115 98 108" stroke="#734020" stroke-width="3" stroke-opacity=".42" fill="none"/>
    <path d="M4 91V107Q18 115 42 109T77 112T97 106" stroke="#dda35d" stroke-width="3" opacity=".5" fill="none" stroke-linecap="round"/>
    <path d="M2 78V105Q3 112 11 111L62 111Q84 111 94 109L98 104V78Z" fill="url(#fd-wall)" stroke="#3f611f" stroke-width="1"/>
    ${repeat(18,k=>`<path d="M${6+5*k} 103l${rand(5)-2} ${4+rand(6)}" stroke="${k%3===0?'#47642f':'#7ba843'}" opacity=".72" stroke-width="${1+rand(2)}" stroke-linecap="round"/>`)}
    ${repeat(9,k => `<ellipse cx="${9+k*10+rand(4)}" cy="${112+rand(5)}" rx="${1+rand(3)}" ry="1.5" fill="${k%2?'#542813':'#e7b165'}" opacity=".6"/>`)}
  `;
  return `<g id="fd-tuft-${i}">
    ${soil}
    <path d="${turf}" fill="#3b6424" stroke="#405923" stroke-width="3.3"/>
    <path d="${turf}" fill="url(#fd-meadow)" transform="rotate(${shift} 50 50)"/>
    <path d="${turf}" fill="${patchColours[i]}" fill-opacity=".49"/>
    <path d="${turf}" fill="url(#fd-pad)" stroke="#44721f" stroke-width="1.1" stroke-opacity=".65"/>
    <path d="M3 77L3 11Q3 3 12 3T88 3Q96 3 96 9" fill="none" stroke="#fbf5b1" opacity=".4" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M3 90Q3 97 10 97L89 97Q97 97 97 89V24" fill="none" stroke="#40722b" opacity=".34" stroke-width="3.2"/>
    <rect x="6.2" y="6.2" width="87.6" height="87.6" rx="7" fill="none" stroke-dasharray="3.1 4.5" stroke-linecap="round" stroke="#fff7b5" opacity=".4" stroke-width="1.35"/>
    ${repeat(7, j => `<path d="M${12+rand(73)} ${13+rand(73)}l${1+rand(6)} ${-1-rand(4)}" fill="none" stroke="${j%2===0?'#487631':'#fff7a2'}" stroke-width="${1.3+rand(13)/10}" opacity=".5" stroke-linecap="round"/>`)}
    ${stamp('blades', 19 + rand(18), 26 + rand(13), rand(60)-30, .55 + rand(50) / 100)}
    ${stamp('blades', 59 + rand(20), 68 + rand(12), rand(70)-35, .5 + rand(55) / 100)}
    ${(flowers[i] || []).map(f => stamp(...f)).join('')}
  </g>`;
}
const patches = repeat(16, patch);

function edgeRulers() {
  const ticks = repeat(41, i => `<path d="M${i*10} -35v${i%10===0?13:i%5===0?8:4}" stroke-width="${i%10===0?2.2:1}" stroke-linecap="round"/>`);
  const measure = `<g stroke="#7b7753" fill="none"><path d="M0 -35H400" stroke-width="1.4"/>${ticks}</g>
    <rect x="164" y="-51" width="72" height="32" rx="15" fill="#fff6d8" stroke="#b9a87a"/>
    <text y="-28" x="200" fill="#344d3d" text-anchor="middle" font-weight="850" font-size="22">4 m</text>`;
  return `<g>${measure}</g><g transform="translate(0 400) rotate(-90)">${measure}</g>`;
}
const threadStyles = [
  ['#6f2318',11.8,0,0,.96], ['#be301a',10.6,0,0,1],
  ['url(#fd-braid)',8.7,0,-.35,1], ['#ffb479',1.55,-2.35,-2.65,.63]
];
export function yarn(d, cls='') {
  return `<g class="fd-yarn ${cls}" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="${d}" stroke="#46250d" stroke-width="13" opacity=".27" transform="translate(1.2 4.5)"/>
    ${threadStyles.map(([s,w,x,y,op]) => `<path d="${d}" stroke="${s}" stroke-width="${w}" opacity="${op}" transform="translate(${x} ${y})"/>`).join('')}
  </g>`;
}
function reel(full) {
  return `<g class="fd-bobbin" transform="translate(124 462) rotate(-9)">
    <ellipse rx="52" ry="17" cy="18" cx="5" fill="#653716" opacity=".19" filter="url(#fd-dusk)"/>
    <path d="M-35-14L35-14V13H-35Z" fill="url(#fd-warm)" stroke="#774021" stroke-width="2"/>
    <path d="M-28-9L23-9 M-28-7Q-18-5 -3-7" stroke="#ffdf8f" stroke-width="2" opacity=".88" stroke-linecap="round"/>
    <path d="M-28 8Q-19 5 -4 7T26 7M-16 2Q4 4 26 2" opacity=".64" stroke="#834b22" stroke-width="1.35" fill="none"/>
    <g clip-path="url(#fd-stock)">
    <path d="M-32-15L28-14V14L-32 15Z" fill="#872918"/>
    ${repeat(12,i => `<path d="M${-28+i*5} -16q${8-i%3*3} 13 ${i%2?2:0} 30" stroke="#db3825" stroke-width="4.3" stroke-linecap="round"/>
      <path d="M${-28+i*5} -14l1 9" stroke="#ff9573" opacity=".75" stroke-width="2.4" stroke-linecap="round"/>`)}
    <path d="M-27 10L22-9" stroke="#982818" stroke-width="5" stroke-linecap="round"/>
    <path d="M-27 8L22-11" stroke="#f25234" stroke-width="3" stroke-linecap="round"/>
    </g>
    <clipPath id="fd-stock" clipPathUnits="userSpaceOnUse">
      <rect x="-32" y="-20" width="${full?64:0}" height="40"/>
    </clipPath>
    <rect x="-39" width="11" y="-25" height="50" rx="5.5" fill="url(#fd-warm)" stroke="#693b1d" stroke-width="1.8"/>
    <rect x="28" width="11" y="-25" height="50" rx="5.5" fill="url(#fd-warm)" stroke="#693b1d" stroke-width="1.8"/>
    <ellipse cx="37" rx="9" ry="24" fill="#f2be69" stroke="#965927" stroke-width="1.4"/>
    <ellipse cx="38" rx="5.9" ry="19" fill="none" stroke="#cb8337" stroke-width="1.3"/>
    <ellipse cx="38" rx="3.6" ry="7" fill="#7b4624"/>
    <path d="M-36-19v12M31-19v11" stroke="#ffedab" stroke-width="2" stroke-linecap="round"/>
  </g>`;
}
function stitchEdges(edges, colour, thickness, dash) {
  return `<path d="${path(edges)}" stroke="${colour}" stroke-width="${thickness}" fill="none" stroke-dasharray="${dash}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function label(x, y, text, fill, axis='') {
  return `<g transform="translate(${x} ${y}) ${axis}"><rect x="-40" y="-19" width="80" height="38" rx="10" fill="${fill}" stroke="#633b1a" stroke-width="1.2" stroke-opacity=".51"/>
      <rect x="-36" y="-15" width="72" height="30" rx="7" fill="none" stroke="#fffbdf" stroke-width="1.1" stroke-dasharray="4 3" opacity=".65"/>
      <text y="7" x="0" fill="#fff9e9" text-anchor="middle" font-weight="900" font-size="21">${text}</text></g>`;
}

function hole(index, mode) {
  if (index === null) return '';
  const [x,y] = cellPos(index);
  const repair = mode === 'repair';
  return `<g transform="translate(${x} ${y})">
    <rect x="0" y="0" width="100" height="103" rx="9" fill="#c69d62" opacity=".27"/>
    <rect class="fd-socket" x="9" y="13" width="82" height="80" rx="9" fill="#fff6d8" fill-opacity="${repair?.86:.24}" stroke="#826743" stroke-width="2.4" stroke-dasharray="6 6"/>
    ${repair?`<path d="M50 42V70M36 56H64" stroke="#426a3e" stroke-linecap="round" stroke-width="5"/>`:''}
    ${mode==='ask'?`<text x="50" y="76" text-anchor="middle" fill="#85502b" font-size="42" font-family="var(--display)" font-weight="750">?</text>`:''}
  </g>`;
}

export function pointAt(edges, length) {
  const d = Math.min(Math.max(0, length), edges.length);
  const whole = Math.min(edges.length - 1, Math.floor(d));
  const [x,y,a,b] = edges[whole], u = d - whole;
  return [(x + (a-x)*u)*100, (y + (b-y)*u)*100];
}

function lineAt(edges, d) {
  if (d <= 0) return '';
  const whole = Math.floor(d);
  const s = path(edges.slice(0, whole));
  const [x,y] = pointAt(edges, d);
  if (d <= whole) return s;
  const [a,b] = edges[whole];
  return (s || `M${a*100} ${b*100}`) + `L${x} ${y}`;
}

function hits(t) {
  return `<div class="fd-hitgrid" role="group" aria-label="${t('4 by 4 field. Arrows move focus. Choose a patch, then the gap.', '四乘四草地。方向键切换，选择草皮，再点缺口。')}">
    ${repeat(16, i => {
      const [x,y] = xy(i);
      const kind = i === GAP ? t('Gap','缺口') : t('Grass','草皮');
      return `<button type="button" data-cell="${i}" class="fd-hit" aria-pressed="false" tabindex="${i===0?0:-1}"
                aria-label="${t(`${kind}, row ${y+1}, column ${x+1}`,`${kind}，第 ${y+1} 行，第 ${x+1} 列`)}"></button>`;
    })}
  </div>`;
}

export function drawBoard({ t, mode, shape, original = false }) {
  const interactive = mode === 'repair';
  const oldLine = original || mode === 'ask';
  const surface = original ? yesterday : shape;
  const outline = oldLine ? yesterday : surface;
  const gap = original ? null : surface.from ?? GAP;
  const trace = outline.edges;
  const visibleGap = trace.slice(SPOOL);
  const delta = compare(yesterday, surface);
  const drawCells = surface.cells.map(i => {
    const [x,y] = cellPos(i);
    const turfId = i === GAP && surface.from != null ? surface.from : i;
    return `<g transform="translate(${x} ${y})"><g class="fd-square" data-pos="${i}">
      <use href="#fd-tuft-${turfId}"/><rect class="fd-rim" x="4" y="4" width="92" height="92" rx="9" stroke-width="5" stroke="#fff7c6" fill="#ffe485" fill-opacity=".22" opacity="0"/>
    </g></g>`;
  }).join('');
  const pegs = trace.map(([x,y]) => stamp('peg',100*x,100*y, x===0?-42:x===4?42:0)).join('');
  const measure = mode === 'wind';
  const stitches = measure || interactive || mode === 'result' ? stitchEdges(delta.lost, '#674832', 4.4, '4 7') : '';
  const showLabel = mode === 'ask' || surface.fits || original;
  const ready = !original && mode !== 'ask';
  const measureRings = `
    ${stitchEdges(trace, '#324831', 7.2, 'none')}
    ${stitchEdges(trace, '#fff6c5', 3.8, '8 7')}
    ${stitches}
    ${visibleGap.length ? `<g class="fd-uncovered">
      ${stitchEdges(visibleGap, '#283f34', 11.2, 'none')}
      ${stitchEdges(visibleGap, '#ffe787', 7, '8 8')}</g>`:''}
  `;
  // The transformation is deliberately applied to the finished drawing;
  // lengths and every stop on the replay slider use unprojected metres.
  return `<svg class="fd-art" viewBox="0 0 576 500" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <defs>${definitions}${patches}</defs>
    <g class="fd-map" transform="${plane}">
      <g fill-rule="evenodd">
        <path d="${path(surface.edges)}" transform="translate(3 32)" opacity=".28" filter="url(#fd-dusk)" fill="#603b22"/>
        <path d="${path(surface.edges)}" transform="translate(-1 23)" opacity=".34" filter="url(#fd-contact)" fill="#54321c"/>
      </g>
      ${edgeRulers()}${hole(gap,mode)}
      ${drawCells}
      <g class="fd-fence">
        ${pegs}
        ${ready?measureRings:''}
        ${yarn(measure?'':path(trace.slice(0,SPOOL)), 'fd-actual')}
        <g class="fd-head" opacity="0">
          <circle cy="-1" r="10" fill="#fff7bf" stroke="#7f3014" stroke-width="2"/>
          <circle cy="-1" r="6.5" fill="#df3b23"/><circle cx="-2.3" cy="-3.2" r="2.1" fill="#ffb88f"/>
        </g>
        ${showLabel ? label(surface.fits?250:349,surface.fits?6:0,'16 m', surface.fits ? '#205b43' : '#ad341f','rotate(3)'):''}
        ${measure && !original ? `<g class="fd-uncovered">
          <path d="M205 353H247L252 427M247 353V305" fill="none" stroke="#5b381a" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="205" cy="353" r="4" fill="#ffed99" stroke="#563921" stroke-width="1.8"/>
          <circle cx="247" cy="305" r="4" fill="#ffed99" stroke="#563921" stroke-width="1.8"/>
          ${label(252,443,'2 m','#375438','rotate(3)')}</g>`:''}
        ${interactive?`<rect class="fd-old-boundary" x="7" y="7" width="386" height="386" rx="9" stroke="#fff6b2" stroke-width="5" stroke-dasharray="6 7" stroke-linecap="round" fill="none" opacity="0"/>`:''}
      </g>
      ${interactive?'<g class="fd-ghost"></g>':''}
    </g>
    <g class="fd-spool">
      <g class="fd-tail" opacity="${ready?0:1}">
        <path d="M98 461Q49 443 38 470Q32 487 56 485" stroke="#633618" stroke-width="8" stroke-opacity=".25" fill="none" stroke-linecap="round"/>
        ${yarn('M98 458Q49 440 38 467Q32 484 56 482')}
      </g>
      ${reel(!ready)}
    </g>
    <g class="fd-flowerbud" transform="translate(522 433) rotate(22)">
      ${stamp('leaf',17,-7,25,1.3)}${stamp('leaf',12,-12,100)}${stamp('buttercup',15,-10,10,1.25)}
      ${stamp('leaf',-4,-1,-13,1.2)}${stamp('daisy',-4,1,-14,1.36)}
    </g>
  </svg>${interactive ? hits(t) : ''}`;
}

export function updateTrace(board, amount, original = false) {
  const d = Math.max(0, Math.min(SPOOL, amount));
  const edges = (original ? yesterday : today).edges;
  const dPath = lineAt(edges, d);
  board.querySelectorAll('.fd-actual path').forEach(p => p.setAttribute('d', dPath));
  const head = board.querySelector('.fd-head');
  head.setAttribute('transform', 'translate(' + pointAt(edges,d).join(' ') + ')');
  head.setAttribute('opacity', '1');
  board.querySelector('#fd-stock rect').setAttribute('width', String(64 * (1 - d/SPOOL)));
  board.querySelector('.fd-tail').setAttribute('opacity', String(Math.min(1,(SPOOL-d)/2)));
  board.classList.toggle('fd-arrived', d >= SPOOL);
}
