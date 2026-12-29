import {area, perimeter, judge, normalize} from './math.js';
import {artDefs, box, compass, contours, dot, fibre, fill, label, meadow, path, use} from './rect-art.js';
import {rotationNote,sideRange} from './rect-rules.js';

const X = 101, Y = 82, DX = 48, DY = 39, W = 8*DX, H = 8*DY;
const cap = (n, low) => Math.max(low, Math.min(8, n));
const numbers = Array.from({length:8}, (_, i) => i+1);
const stitch = 'stroke-dasharray="5 5"';

function grid(t, side, lo) {
  const dots = numbers.map(i => numbers.map(j => dot(X+i*DX, Y+j*DY, 2.2, '#b3a47f')).join('')).join('');
  const lines = numbers.map(i =>
    path(`M${X+i*DX} ${Y}v${H}M${X} ${Y+i*DY}h${W}`, '#ab9f7d', 1.3, 'stroke-dasharray="3 4"')
  ).join('');
  const studio = side === 5;
  return `<svg class="rx-drawing" viewBox="0 0 584 474" focusable="false" aria-hidden="true">
    <defs>
      ${artDefs()}
      <clipPath id="rx-clip"><rect x="11" y="9" width="562" height="448" rx="24"/></clipPath>
      <pattern id="rx-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(41)">
        ${path('M0 0V10','#c1a373',2.3)}
      </pattern>
    </defs>
    ${box(6, 9, 572, 455, 25, '#4c4428')}
    ${box(6, 3, 572, 456, 25, fill('flax'), 'stroke="#88623f" stroke-width="2"')}
    ${box(10, 8, 564, 447, 21, studio?'#305f57':'#325c44')}
    ${box(15, 13, 554, 437, 17, 'none', 'stroke="#f1dfab" stroke-width="1.45" stroke-dasharray="5 5"')}
    ${box(22, 20, 540, 423, 12, fill('paper'), 'stroke="#876644" stroke-width="1.5"')}
    <g clip-path="url(#rx-clip)" opacity=".62">
      ${contours()}
      ${use('pine', 48, 132, 1.3)}${use('pine', 34, 146, .78)}
      ${use('pine', 520, 356, .86)}${use('pine', 535, 365, 1.45)}
      ${use('pine', 551, 380, .75)}
    </g>
    ${use('stud', 41, 39)}${use('stud', 543, 39)}
    ${use('stud', 41, 425)}${use('stud', 543, 425)}
    ${compass(523, 97, 1.02)}
    ${path('M79 46h34', '#275577', 3.8, stitch)}
    ${label(198,52,'Pip · '+side+' × '+side+' m',20,'#245473')}
    ${fibre('M316 46H348',5)}
    <g data-rx-label></g>
    ${box(X, Y, W, H, 2, '#e7dfc4', 'fill-opacity=".38" stroke="#a89977" stroke-width="1.5"')}
    ${lo>1 ? box(X,Y,DX*(lo-1),H,0,fill('hatch'))+box(X+DX*(lo-1),Y,W-DX*(lo-1),DY*(lo-1),0,fill('hatch')):''}
    ${lines}${dots}
    ${box(X, Y, side*DX, side*DY, 0, '#699fa0', 'opacity=".17"')}
    <g data-rx-plot></g>
    <g data-rx-measures></g>
    <g data-rx-handle></g>
  </svg>`;
}

function renderPlot(svg, t, side, dims, solved, guide) {
  const [x,y] = dims;
  const px = X + x*DX, py = Y + y*DY;
  svg.querySelector('[data-rx-label]').innerHTML =
    label(438,52,t('You','你的')+' · '+x+' × '+y+' m',20,'#8c331f');
  // The dashed baseline is inset from its real grid edges by 6 px so both
  // outlines remain visible even when the two plots coincide.
  const base = `M${X+6} ${Y+6}h${side*DX-12}v${side*DY-12}h-${side*DX-12}Z`;
  const target = `M${px+3} ${py}H${X+W+5}M${px} ${py+3}V${Y+H+9}`;
  svg.querySelector('[data-rx-plot]').innerHTML = `
    ${meadow(X, Y, x, y, DX, DY, {active:true,reveal:solved})}
    ${path(base, '#fffada',5.7,'stroke-dasharray="7 7"')}
    ${path(base, '#174f79',3.1,'stroke-dasharray="7 7"')}
    ${path(target, '#a53721', 1.8, 'stroke-dasharray="3 5"')}
    ${guide ? path(`M${X} ${Y+guide*DY} H${X+W}`, '#fff8dd', 5, stitch)+
      path(`M${X} ${Y+guide*DY} H${X+W}`, '#855423', 2.8, stitch):''}`;
  const tick = (u,v,i,current) =>
    (current===i ? dot(u,v,14, '#a6371f') : '')+
    label(u,v+6,i,18,current===i?'#fff8d6':'#514b34');
  svg.querySelector('[data-rx-measures]').innerHTML = numbers.map(i =>
    tick(X+i*DX, 421, i, x) + tick(65, Y+i*DY, i, y)
  ).join('');
  svg.querySelector('[data-rx-handle]').innerHTML = `
    <g transform="translate(${px} ${py})">
      <g class="rx-grip">
        ${dot(1,4,19,'#7e4927','opacity=".40"')}
        ${dot(0,1.5,19,'#b86d20','stroke="#824d23" stroke-width="1.6"')}
        ${dot(0,-1,18,fill('gold'),'stroke="#fff2bd" stroke-width="2"')}
        ${dot(0,-1,14,solved?'#215844':'#ffd768','stroke="#87511e" stroke-width="1.2" stroke-dasharray="2 3"')}
        ${solved ? path('M-7 -2l5 5 9 -10','#fff9e4',3) :
          path('M-6 -7L6 5M-6 -1V-7H0M6 -1V5H0','#613919',3)}
      </g>
    </g>`;
}

function stepper(axis, t, icon) {
  const direction = axis === 0 ? t('Across','横向') : t('Down','纵向');
  const button = n => `<button class="rx-step" data-axis="${axis}" data-add="${n}"
    aria-label="${direction} ${n>0?t('increase by 1 m','增加 1 米'):t('decrease by 1 m','减少 1 米')}">${icon(n > 0 ? 'plus' : 'minus')}</button>`;
  return `<div class="rx-stepper">
    <span class="rx-direction">${direction}</span>
    <div class="rx-adjust">${button(-1)}<span class="rx-value" data-dim="${axis}"></span>${button(1)}</div>
  </div>`;
}

function readouts(base, dims, t, icon) {
  const areaOK = area(dims) <= area(base);
  const fenceOK = perimeter(dims) > perimeter(base);
  const measure = (name, value, target, ok, unit) => `
    <div class="rx-meter${ok?' is-good':''}">
      <span class="rx-unit">${name}</span>
      <span class="rx-num">${value} <small>${unit}</small></span>
      <span class="rx-goal">${target} ${unit} ${ok?icon('check'):''}</span>
    </div>`;
  return measure(t('Fence','围栏'),perimeter(dims),`&gt; ${perimeter(base)}`,fenceOK,'m')+
    measure(t('Area','面积'),area(dims),`≤ ${area(base)}`,areaOK,'m²');
}

function feedback(t, base, dims) {
  const verdict = judge(base,dims);
  switch (verdict) {
    case 'short': return t('This fence is shorter. Make the two sides add up to more than '+perimeter(base)/2+' m.',
      '围栏还短了。让两条相邻边加起来超过 '+perimeter(base)/2+' 米。');
    case 'tie': return t('The fences tie. Can you add to one side without covering too much grass?',
      '两圈围栏一样长。能拉长一条边，又不铺太多草皮吗？');
    case 'support': return t('Both grew. This one agrees with Pip. Can you make it narrower?',
      '围栏和面积都变大了，符合 Pip 的猜想。试试把短边缩短。');
    default: return '';
  }
}

function reaction(t, base, dims) {
  const extra=perimeter(dims)-perimeter(base);
  const less=area(base)-area(dims);
  if (!less) return t(`“You used ${extra} m more yarn for exactly the same area!”`,
    `“多用 ${extra} 米毛线，围住的面积却和我一样大！”`);
  return t(`“Wait, that’s ${extra} m more yarn and ${less} m² less grass!”`,
    `“咦，毛线多用 ${extra} 米，草地反而少了 ${less} 平方米！”`);
}

function hintText(t, side, level) {
  const h = side === 4 ? [
    t('A long, narrow plot can use lots of yarn. Stretch one edge first.', '又长又窄的地块也能用掉很多线。先把一条边拉长。'),
    t('Try two rows. The dotted guide marks how far 16 squares can reach.', '试试只铺两行。横向虚线标出了 16 块草皮能铺多远。'),
    t('Start with 6 across and 2 down. What changes if you add a column?', '从横向 6 列、纵向 2 行开始，再加一列会怎样？')
  ] : [
    t('Try the shortest side allowed by the new rule.', '把一条边缩到新规定允许的最短长度。'),
    t('Follow the dotted line for three rows. How wide can your plot be?', '沿虚线铺三行。还能向右铺多远？'),
    t('Try 7 across and 3 down. You have 4 m² left. Can you add a column?', '试试横向 7 列、纵向 3 行。还剩 4 平方米，能再放一列吗？')
  ];
  return h[level-1] || '';
}

/**
 * The 4×4 rebuttal and the 5×5 follow-up share a physical controller.
 * State lives in the parent notebook. Only committed examples are used
 * downstream. A learner can remeasure without losing a previous solution.
 */
export function buildPlot(root, c, {sheet, side, lo, onSolve, onNext}) {
  const {t, icon} = c;
  const lab = side === 5;
  const key = lab ? 'lab' : 'rect';
  const base = [side,side];
  const start = lab ? [6,5] : [5,4];
  if (!Array.isArray(sheet.dims) || sheet.dims.length !== 2 ||
      !sheet.dims.every(d=>Number.isInteger(d) && d>=lo && d<=8)) {
    sheet.dims = start.slice();
  }
  if (judge(base, sheet.dims) !== 'counter') sheet.solved = false;
  let error = '', pointer, frame;
  const intro = lab ?
    t('“But those plots are so thin! Let’s try rectangles with every side between 3 and 8 m.”', '“那些地块都太窄啦！这次让每条边都在 3 到 8 米之间吧。”') :
    t('“A missing square? That’s no rectangle! For rectangles, more fence always means more grass.”',
      '“缺了一格就不算长方形啦！换成长方形，围栏越长，草地就一定越大。”');
  const heading = lab ? t('A tighter rule','把条件收紧') : t('A fair test','长方形才算数');
  const brief = t(`Beat Pip’s ${side} × ${side} m square. Use <b>more fence</b> for <b>the same or less grass</b>.`,
    `挑战 Pip 的 ${side} × ${side} 米正方形。用<b>更长的围栏</b>，围住<b>一样大或更小的草地</b>。`);
  root.innerHTML = `<div class="stage-grid rx-stage">
    <div class="rx-intro">
      <h1>${heading}</h1>
      <div data-rx-speaker></div>
      <div>
        <p class="lead rx-brief">${brief}</p>
        <p class="rx-limits">${sideRange(lo,8,t)} · ${rotationNote(t)}</p>
      </div>
    </div>
    <div class="rx-canvas">
      <div class="rx-board" tabindex="0" role="group" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Enter" aria-describedby="rx-control-guide">
        ${grid(t,side,lo)}
      </div>
      <p class="rx-guide" id="rx-control-guide">${icon('ruler')}
        <span>${t('Drag the gold pin, tap a corner or use the arrow keys.', '拖动金色图钉、点选格角，或用方向键调整。')}</span>
      </p>
    </div>
    <div class="rx-controls">
      <div class="rx-steppers">${stepper(0,t,icon)}${stepper(1,t,icon)}</div>
      <div class="rx-summary" aria-hidden="true"></div>
      <div class="sr" aria-live="polite" aria-atomic="true" data-rx-live></div>
      <p class="rx-response" role="status" hidden></p>
      <div class="actions rx-actions">
        <button class="btn primary" data-rx="check"></button>
        <button class="btn" data-rx="hint"></button>
        <button class="btn icon" data-rx="reset" aria-label="${t('Reset plot','恢复初始地块')}" title="${t('Reset plot','恢复初始地块')}">${icon('reset')}</button>
      </div>
    </div>
  </div>`;
  const stage = root.querySelector('.rx-stage');
  const q = sel => stage.querySelector(sel);
  const board = q('.rx-board'), svg=q('.rx-drawing');
  const hintButton=q('[data-rx="hint"]'), check=q('[data-rx="check"]');
  const readout = q('.rx-summary'), response = q('.rx-response');
  const live = q('[data-rx-live]');
  const steppers = Array.from(stage.querySelectorAll('[data-add]'));
  const headingNode = q('.rx-intro h1');
  const speaker=q('[data-rx-speaker]');
  let lastLine;
  function draw() {
    const dims = sheet.dims, solved = sheet.solved;
    const summary = t(`Your plot is ${dims[0]} by ${dims[1]} m. Fence ${perimeter(dims)} m. Area ${area(dims)} square metres.`,
      `你的地块为 ${dims[0]} 乘 ${dims[1]} 米，围栏 ${perimeter(dims)} 米，面积 ${area(dims)} 平方米。`);
    const level = sheet.showHint ? sheet.level : 0;
    const ready = judge(base,dims)==='counter';
    renderPlot(svg, t, side, dims, solved, level>=2 ? (lab?3:2) : 0);
    board.setAttribute('aria-label',summary+t(
      ` Aim for over ${perimeter(base)} m and at most ${area(base)} square metres. Press Enter to ${solved?'continue':'test'}.`,
      `目标为围栏超过 ${perimeter(base)} 米，面积不超过 ${area(base)} 平方米。按回车${solved?'继续':'检验'}。`));
    live.textContent=summary;
    const line=solved ? (lab ? t('“No missing square this time! What if we make every side at least 4 m?”',
      '“这次明明没有缺口！如果让每条边都至少有 4 米呢？”') : reaction(t,base,dims)) : intro;
    if (line!==lastLine) {
      speaker.innerHTML=c.pip(line);
      lastLine=line;
    }
    headingNode.textContent = solved ? (lab?t('Two metres. Again!','又差两米！'):t('A plot worth pinning','值得钉上墙的一对')) : heading;
    for (const el of steppers) {
      const edge = +el.dataset.axis;
      const d = dims[edge] + +el.dataset.add;
      el.setAttribute('aria-disabled',String(d < lo || d > 8));
    }
    for(let axis=0;axis<=1;axis++) {
      q(`[data-dim="${axis}"]`).innerHTML = `${dims[axis]}<small>m</small>`;
    }
    readout.innerHTML=readouts(base,dims,t,icon);
    const win = lab ?
      t('One less square metre. Two more metres of yarn. The same mystery, with a rectangle!',
        '面积少了 1 平方米，围栏多了 2 米。长方形也重现了最初的谜案！') :
      (area(dims) === area(base) ?
        t('The areas tie. Does this pair count? Bring it to Pip’s wall.', '面积打成平手，这一对算吗？带去证据墙看看。') :
        t('More fence, less grass. Where will your pair fit on Pip’s wall?', '围栏更长，草地更小。把这一对钉在证据墙上的哪里呢？'));
    response.textContent = solved ? win : error || hintText(t,side,level);
    response.hidden = !response.textContent;
    response.classList.toggle('win',!!solved);
    stage.classList.toggle('is-ready',ready);
    stage.classList.toggle('is-solved',!!solved);
    check.innerHTML = solved ?
      (lab ? t('Unroll the map','展开地图') : t('To the wall','前往证据墙'))+icon('arrow') :
      t('Test my plot','检验地块')+icon(ready?'check':'arrow');
    check.className = 'btn '+(solved?'green':'primary');
    hintButton.hidden=!!solved;
    hintButton.innerHTML=icon('hint')+(sheet.level === 3 && sheet.showHint?
      t('Hide hint','收起提示') : t('Hint','提示')+(level?' '+Math.min(3,level+1)+'/3':''));
  }
  function update(x,y,quiet=false) {
    const w = cap(x,lo), h=cap(y,lo);
    if (sheet.dims[0]===w && sheet.dims[1]===h) return false;
    sheet.dims = [w,h];
    sheet.solved = false;
    error = '';
    draw();
    if (!quiet) { c.sound('tap'); c.save(); }
    return true;
  }
  for (const btn of steppers) {
    btn.addEventListener('click', () => {
      const d = sheet.dims.slice();
      d[+btn.dataset.axis] += +btn.dataset.add;
      update(...d);
    });
  }
  board.addEventListener('keydown', e=>{
    if (e.ctrlKey || e.metaKey || e.altKey || pointer) return;
    if (e.key==='Enter') {
      e.preventDefault();
      if (!e.repeat) check.click();
      return;
    }
    const shift = {
      ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]
    }[e.key];
    if (!Array.isArray(shift)) return;
    e.preventDefault();
    update(sheet.dims[0]+shift[0], sheet.dims[1]+shift[1]);
  });
  function position(e) {
    const transform = svg.getScreenCTM();
    if (!transform) return;
    const p = new DOMPoint(e.clientX,e.clientY).matrixTransform(transform.inverse());
    return [Math.round((p.x-X)/DX), Math.round((p.y-Y)/DY)];
  }
  function drag(e) {
    if (e.pointerId!==pointer?.id) return;
    const d = position(e);
    if (d) update(...d,true);
  }
  board.addEventListener('pointerdown', e=>{
    if (pointer || e.button !== 0) return;
    const d = position(e);
    if (!d || d[0]<0 || d[0]>8 || d[1]<0 || d[1]>8) return;
    pointer={id:e.pointerId, prior:sheet.dims.slice(),solved:sheet.solved};
    board.setPointerCapture(e.pointerId);
    board.classList.add('is-dragging');
    update(...d,true);
    c.sound('pick');
  });
  board.addEventListener('pointermove',e=>{
    if(e.pointerId!==pointer?.id) return;
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>drag(e));
  });
  function finish(e) {
    if (e.pointerId!==pointer?.id) return;
    cancelAnimationFrame(frame);
    if (e.type==='pointerup') {
      drag(e);
      c.sound('drop');
    } else {
      sheet.dims=pointer.prior;
      sheet.solved=pointer.solved;
      draw();
    }
    pointer=null;
    board.classList.remove('is-dragging');
    c.save();
  }
  ['pointercancel','pointerup','lostpointercapture'].forEach(name=>board.addEventListener(name,finish));
  hintButton.addEventListener('click',()=>{
    error='';
    if(sheet.level===3 && sheet.showHint) sheet.showHint=false;
    else {
      if (sheet.level<3 || !sheet.level) {
        sheet.level=(sheet.level||0)+1;
        c.state.hints[key]=(c.state.hints[key]||0)+1;
      }
      sheet.showHint=true;
    }
    c.sound('tap'); draw(); c.save();
  });
  q('[data-rx="reset"]').addEventListener('click',()=>{
    Object.assign(sheet,{dims:start.slice(),solved:false,level:0,showHint:false});
    error=''; c.sound('undo'); draw(); c.save();
  });
  check.addEventListener('click',()=>{
    if(sheet.solved) { onNext(); return; }
    sheet.attempts = (sheet.attempts||0)+1;
    if(judge(base,sheet.dims)==='counter') {
      sheet.solved=true;
      sheet.showHint=false;
      onSolve(normalize(sheet.dims));
      c.sound('win');
    } else {
      error=feedback(t,base,sheet.dims);
      c.sound('thread');
    }
    draw(); c.save();
  });
  draw();
  return ()=>cancelAnimationFrame(frame);
}
