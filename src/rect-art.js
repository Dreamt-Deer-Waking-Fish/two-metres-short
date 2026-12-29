import {artURL} from './assets.js'
/** SVG building blocks for the field journal's two interactive maps. */
export const box = (x, y, w, h, r, fill, more = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
export const path = (d, color, width, more = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
export const dot = (x, y, r, fill, more = '') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
export const label = (x, y, content, size = 17, fill = '#253f35', more = '') =>
  `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="850" text-anchor="middle" ${more}>${content}</text>`;
const stops = palette => palette.map((c, i) =>
  `<stop offset="${i / (palette.length - 1)}" stop-color="${c}"/>`).join('');
export const linear = (id, palette, vertical = false) =>
  `<linearGradient id="${id}" ${vertical ? 'x2="0%" y2="100%"' : ''}>${stops(palette)}</linearGradient>`;
const texture = (id, asset, n, color) =>
  `<pattern id="${id}" width="${n}" height="${n}" patternUnits="userSpaceOnUse">
   <rect width="${n}" height="${n}" fill="${color}"/>
   <image width="${n}" height="${n}" href="${artURL(asset)}"/>
  </pattern>`;
export const fill = id => `url(#rx-${id})`;

export function artDefs() {
  return `
    ${texture('rx-grass', 'grass', 205, '#8ab74e')}
    ${texture('rx-paper', 'paper', 219, '#fff5db')}
    ${texture('rx-flax', 'flax', 177, '#e7d3aa')}
    ${linear('rx-brass', ['#b97317', '#f7c657', '#fff0a3', '#de952f', '#ffdb75'])}
    ${linear('rx-wood', ['#683824', '#ae6434', '#f0b276', '#b46a37', '#8d5031', '#72351c'])}
    ${linear('rx-sod', ['#374429', '#906d43', '#604127'], true)}
    ${linear('rx-edge', ['#b0cd57', '#679037', '#3e642e'], true)}
    ${linear('rx-light', ['#fff4ad', '#e1fc96', '#70a647'], true)}
    ${linear('rx-gold', ['#fff6b0', '#fbd665', '#f6b73f', '#da881d'], true)}
    <g id="rx-daisy">
      <ellipse cx="1.2" cy="2.4" rx="5.4" ry="4.7" fill="#416728" opacity=".52"/>
      ${Array.from({length:6}, (_, n) =>
        `<ellipse cx="0" cy="-3.5" rx="1.9" ry="3" fill="#fffdee" transform="rotate(${n*60})"/>`).join('')}
      ${dot(0, 0, 2.45, '#f8ac21')}${dot(-.5, -.7, 1.2, '#ffe17a')}
    </g>
    <g id="rx-tuft">
      ${path('M0 0 q-2 -5 -5 -5 M0 0 q0 -5 -1 -8 M0 0 q2 -4 4 -5', '#386d27', 1.85)}
      ${path('M1 -1 q3 -5 4 -5 M-2 -2 l-3 -3', '#d3e689', 1.2)}
    </g>
    <g id="rx-pine">
      <ellipse cx="0" cy="8" rx="7" ry="2" fill="#78502d" opacity=".2"/>
      ${path('M0 2v6', '#916339', 2.8)}
      <path d="M-7 5L-3 -2H-5L0 -13L5 -2H3L7 5Z" fill="#5d865b"/>
      <path d="M0 -13L5 -2H3L7 5H0Z" fill="#345f4b"/>
    </g>
    <g id="rx-post">
      ${dot(2, 3, 6.5, '#50412b', 'opacity=".27"')}
      ${box(-5.6, -9, 11.2, 14.5, 4, fill('wood'), 'stroke="#603b26" stroke-width=".9"')}
      <ellipse cx="0" cy="-8.5" rx="5.6" ry="4.5" fill="#ebaf69" stroke="#63381c" stroke-width="1"/>
      <ellipse cx="0" cy="-8.5" rx="3.2" ry="2.3" fill="none" stroke="#bb7a44" stroke-width=".8"/>
      ${dot(-.7, -9, 1, '#935728')}
    </g>
    <g id="rx-stud">
      ${dot(1, 2, 6.8, '#805524', 'opacity=".55"')}
      ${dot(0, 0, 6.4, fill('brass'), 'stroke="#95521f" stroke-width="1"')}
      ${path('M-2.4 -2.4 l4.8 4.8', '#b26e2b', 1.6)}
    </g>`;
}

export function use(id, x, y, scale = 1, angle = 0) {
  return `<use href="#rx-${id}" transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"/>`;
}

export function fibre(d, w = 5) {
  return [
    path(d, '#422e1d', w + 2, 'transform="translate(.8 2)" opacity=".26"'),
    path(d, '#932b1c', w + 1.2),
    path(d, '#db3c22', w - .4),
    path(d, '#ff9a6a', w * .43, `stroke-dasharray="${w*.42} ${w*.82}" transform="translate(-.5 -.65)"`),
    path(d, '#ac2515', w * .3, `stroke-dasharray="${w*.32} ${w*.92}" stroke-dashoffset="${-w*.6}"`),
  ].join('');
}

// The view is slightly oblique. Only the sod band has depth, so the cord,
// the grid and the drag target share the exact same coordinate system.
export function meadow(x, y, columns, rows, dx, dy, options = {}) {
  const width = columns * dx, h = rows * dy;
  const shrink = Math.min(1, dx / 35, dy / 28);
  const depth = 12 * shrink, radius = Math.min(6, dx / 5, dy / 5);
  const blade = [], pegs = [], seams = [];
  const compact = dx < 24 || dy < 19;
  const step = Math.ceil(2 / Math.max(.65, shrink * 2));
  const yarn = options.cord || Math.max(2.6, shrink * 5.8);
  for (let i = 0; i <= columns; i++) {
    if (i && i < columns) seams.push(`M${i*dx} 2V${h-2}`);
    if (i % step === 0 || i === columns) {
      pegs.push([i*dx, 0], [i*dx, h]);
    }
  }
  for (let j = 1; j < rows; j++) {
    seams.push(`M2 ${j*dy}H${width-2}`);
    if (j % step === 0) pegs.push([0, j*dy], [width, j*dy]);
  }
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < columns; i++) {
      const seed = ((i+5)*397 + (j+4)*631 + (i*j+1)*13) % 107;
      const u = (i+.5)*dx, v = (j+.5)*dy;
      if (seed % 3 === 2) {
        blade.push(box(i*dx+1, j*dy+1, dx-2, dy-2, radius, '#305831', 'opacity=".1"'));
      } else if (seed % 3 === 0) {
        blade.push(box(i*dx+1, j*dy+1, dx-2, dy-2, radius, '#fae9ae', 'opacity=".165"'));
      }
      if (!compact || seed % 3 === 0) {
        blade.push(use('tuft', u+(seed%5-2)*dx*.106, v + dy*.18, shrink * (.6 + (seed%7)*.065), seed%50-25));
        if (seed%7===3 || (i === 1 && j === 0)) {
          blade.push(use('daisy', u-dx*.12, v-dy*.04, .9*shrink, seed));
          if (seed%2 === 0) blade.push(use('daisy', u+dx*.14, v+dy*.13, .64*shrink, seed));
        }
      }
      if (!compact) {
        blade.push(path(`M${u+dx*.17} ${v-dy*.24}l1.8 -2.3`, '#d4e792', 1.8, 'opacity=".64"'));
        blade.push(dot(u-dx*.23, v-dy*.17, 1.2, '#679247', 'opacity=".66"'));
      }
    }
  }
  const ring = `M${radius} 0H${width-radius}Q${width} 0 ${width} ${radius}V${h-radius}Q${width} ${h} ${width-radius} ${h}H${radius}Q0 ${h} 0 ${h-radius}V${radius}Q0 0 ${radius} 0Z`;
  return `<g transform="translate(${x} ${y})">
    ${box(4, depth+4, width, h, radius+1, '#53341c', 'opacity=".15"')}
    ${box(1.5, depth+1, width, h, radius, '#493522', 'opacity=".23"')}
    ${box(0, h*.28, width, h*.72+depth, radius, fill('sod'))}
    ${box(0, h-2, width, depth*1.2, radius*.7, fill('sod'))}
    ${box(0, h-5, width, depth*.55+5, radius*.6, fill('edge'))}
    ${Array.from({length: columns}, (_, i) =>
      path(`M${i*dx+dx*.38} ${h+depth*.67}l${dx*.1} ${-depth*.04}`, '#cd965f', Math.max(.6, shrink * 1.4), 'opacity=".8"')
      + (i ? path(`M${i*dx} ${h}v${depth-.6}`, '#3a361e', shrink * 1.2, 'opacity=".8"') : '')
    ).join('')}
    ${box(0, 0, width, h, radius, fill('grass'))}
    ${box(.5, .5, width-1, h-1, radius, fill('light'), 'opacity=".16"')}
    ${blade.join('')}
    ${path(seams.join(''), '#36602c', Math.max(1, shrink*1.4), 'opacity=".68"')}
    ${path(seams.join(''), '#e0eba0', Math.max(.6, shrink), 'transform="translate(1.3 1.3)" opacity=".74"')}
    ${pegs.map(([u,v])=>use('post',u,v,Math.max(.42,shrink))).join('')}
    ${fibre(ring,yarn)}
    ${options.reveal ? path(ring,'#fff8ae',yarn*.57,'class="rx-sweep" pathLength="100" stroke-dasharray="12 88" opacity="0"') : ''}
    ${options.active ? '' : dot(0,0,3.3*shrink,'#ffc891')}
  </g>`;
}

/** Hand-drawn terrain behind both notebook scenes. */
export function contours() {
  let rings = '';
  for (let i = 0; i < 7; i++) {
    rings += path('M-4 110 Q18 80 10 58T42 25Q74 14 90 -4', '#a58a52', 1.15, `transform="translate(${i*8} ${i*7})" opacity=".36"`);
    rings += path('M365 496 Q389 446 469 437T530 381 Q537 334 607 324', '#839561', 1.15, `transform="translate(${i*16} ${i*8})" opacity=".38"`);
  }
  return rings;
}

export function compass(x,y,s=1) {
  return `<g transform="translate(${x} ${y}) scale(${s})" opacity=".85">
    ${dot(0,0,18,'#fff9e5','stroke="#886941" stroke-width="1.4"')}
    ${dot(0,0,14,'none','stroke="#8b7e5b" stroke-dasharray="1 2"')}
    ${path('M-23 0H23M0 -22V22','#746c4b',1.2)}
    <g transform="rotate(17)">
      <path d="M0 -17L5 0H-5Z" fill="#ad3423"/>
      <path d="M0 17L5 0H-5Z" fill="#254e49"/>
      ${dot(0,0,2.7,'#f7d083','stroke="#865e2e"')}
    </g>
  </g>`;
}
