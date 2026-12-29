import { GAP, SPOOL, SIZE, move, xy, today, confidence, prediction, reason, record } from './field-core.js';
import { drawBoard, updateTrace } from './field-art.js';
import { threadMark } from './art.js';
export { preview, demo, record } from './field-core.js';

const steps = ['guess', 'reason', 'confidence', 'wind', 'repair', 'retry', 'fixed'];
const picking = s => ['guess', 'reason', 'confidence'].includes(s.step);
const isAnswer = (dict, id) => Object.hasOwn(dict, id);

function buttons(entries, mode, selected, t, icon) {
  return Object.entries(entries).map(([k, span], i) => {
    const label = t(...span).replace(' 16 m','<span class="fd-unit"> 16 m</span>');
    const badge = mode === 'guess' ? ['&lt;','=','&gt;'][i] : ['A','B','C','D'][i];
    return `<button class="fd-pick fd-${mode}pick" type="button" data-answer="${k}" aria-pressed="${selected===k}">
      <span aria-hidden="true" class="fd-token">${badge}</span>
      <span>${label}</span>
      ${mode === 'reason' ? icon('next') : ''}
    </button>`;
  }).join('');
}

const levels = Object.keys(confidence);
function dial(c, selected) {
  const {t} = c;
  return `<div class="fd-dial" style="--fd-level:${levels.indexOf(selected)}" role="group" aria-label="${t('Confidence','把握程度')}">
    ${Object.entries(confidence).map(([id, span], i) =>
      `<button type="button" class="fd-level" data-level="${id}" aria-pressed="${id===selected}">
        <span aria-hidden="true" class="fd-disc">${i===0?'?':i===1?'✓':'✓✓'}</span>
        <span>${t(...span)}</span></button>`).join('')}
    <span class="fd-knob" hidden aria-hidden="true">${threadMark()}</span>
  </div>`;
}

function choose(c, s) {
  const {t, icon, pip} = c;
  const n = steps.indexOf(s.step) + 1;
  const about = record(s, t);
  const prompt = [
    t('One patch gone', '少了一块草皮'),
    t('What made you think so?', '是什么让你这样想？'),
    t('How sure are you?', '你有多大把握？')
  ][n - 1];
  return `<div class="fd-prehead">
    <span class="eyebrow">${t(['Your hunch','Your reason','Your confidence'][n-1],['先猜一猜','说说理由','掂量把握'][n-1])}</span>
    <span class="fd-dots" aria-hidden="true">${[1,2,3].map(i=>`<i class="${n>=i?'fd-lit':''}"></i>`).join('')}</span></div>
    <h1 tabindex="-1">${prompt}</h1>
    ${n===1 ? `
      ${pip(t('The red yarn marks yesterday’s fence. All 16 m fit the square exactly. Today I lifted out one patch.', '红线标着昨天的围栏。16 米线刚好围住正方形草地。今天我取走了一块草皮。'))}
      <p class="fd-question" id="fd-first">${t('How much yarn will the new edge need?', '沿着新边界走一圈，需要多长的线？')}</p>
      <div class="fd-picks" role="group" aria-labelledby="fd-first">${buttons(prediction, s.step, s.answer, t, icon)}</div>
    ` : `
      <div class="fd-note">
        <span class="fd-notehead">${t('Your prediction','你的预测')}</span>
        <b>${about.answer}</b>
        ${n===3?`<p>${about.reason}</p>`:''}
        <button class="fd-edit" data-fd="edit" type="button">${icon('edit')}${t('Edit','修改')}</button>
      </div>
      ${n===2 ? `<div class="fd-reasons" role="group" aria-label="${t('Reason for your prediction','选择理由')}">
        ${buttons(reason, s.step, s.reason, t, icon)}
      </div>` : `
        ${dial(c, s.confidence)}
        <div class="actions">
          <button type="button" class="btn primary fd-trace" data-fd="trace" ${s.confidence?'':'disabled'}>${icon('play')}${t('Trace the edge','沿边界放线')}</button>
          <button type="button" class="fd-link" data-fd="back">${icon('prev')}${t('Back','上一步')}</button>
        </div>`}
    `}`;
}

function observation(t, s) {
  if (s.answer === 'more' && s.reason === 'edge') return t('You saw the detour! My 16 m ran out with two edges to go.', '你看出了绕路的地方！16 米线用完，还差两条边。');
  if (s.answer === 'more') return t('You called it. Can you spot the edge that turned into three?', '你猜对了。看得出哪一条边变成了三条吗？');
  if (s.reason === 'span') return t('Still four squares across. But the yarn has to turn into the gap and back out.', '整块地还是四格宽，但红线得沿着缺口绕进去，再走出来。');
  if (s.reason === 'area' || s.answer === 'less') return t('One less square, yet my yarn ran out. Let’s look at the edges around the gap.', '少了一格，线却不够了。看看缺口旁新露出的边。');
  return t('I’ve used all 16 m. Only the two striped edges are still bare.', '我已经用完 16 米线，还有两条带条纹的边没围上。');
}

function cornerMark(corner, moved) {
  const [x,y] = xy(moved ?? GAP);
  const transform = corner ? `translate(${x===0?98:0} ${y===0?62:0}) scale(${x===0?-1:1} ${y===0?-1:1})` : '';
  return `<svg viewBox="0 0 98 62" aria-hidden="true" focusable="false"><g transform="${transform}"><path d="${corner?'M5 6H90V22H51V58H5Z':'M2 5H96V50H68V15H30V50H2Z'}" fill="#afce76"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="${corner?'M90 22V58H51':'M30 50H68'}" stroke="#65583c" stroke-width="3" stroke-dasharray="3 5"/>
      <path d="${corner?'M90 22H51V58':'M30 50V15H68V50'}" stroke="#ac3222" stroke-width="5"/>
      <path d="${corner?'M90 22H51V58':'M30 50V15H68V50'}" stroke="#ff9b60" stroke-width="2" stroke-dasharray="2 5"/>
    </g></g></svg>`;
}
function equation(c, corner) {
  const {t} = c;
  return `<div class="fd-equation">
    ${cornerMark(corner,c.state.field.moved)}
    <div><div class="fd-explain">${corner ? t('Two edges out, two in','去掉两条边，露出两条边') : t('One edge out, three in','去掉一条边，露出三条边')}</div>
      <div class="fd-maths">16 − ${corner?'2':'1'} + ${corner?'2':'3'} = <strong>${corner?'16':'18'} m</strong></div></div>
  </div>`;
}

function yesterdayProof(c) {
  const {t,pip} = c;
  return `<div class="fd-yesterday">
    ${pip(t('Four equal sides, four metres each. All my yarn fits, right down to the last peg.', '四条边一样长，每条 4 米。线用完，正好回到第一个木桩。'))}
    <div class="fd-equation">
      <svg viewBox="0 0 98 62" aria-hidden="true" focusable="false">
        <rect x="21" y="3" width="56" height="56" rx="2" fill="#afce76" stroke="#ac3222" stroke-width="4"/>
        <path d="M35 5V57M49 5V57M63 5V57M23 17H75M23 31H75M23 45H75" stroke="#496932" stroke-width="1.5"/>
      </svg>
      <div><div class="fd-explain">${t('Four sides of the square','正方形的四条边')}</div>
        <div class="fd-maths">4 × 4 m = <strong>16 m</strong></div></div>
    </div>
    <p class="fd-verdict">${t('Area was 16 m². The fence followed the square’s outside edge.', '面积为 16 m²，围栏沿着正方形的外边绕一圈。')}</p>
  </div>`;
}

function explanation(c,s) {
  const {t, icon, pip} = c;
  return `<div class="eyebrow">${t('Follow the yarn','跟着红线走')}</div>
    <h1 tabindex="-1"><span class="fd-pending">${t('Counting edges…','数一数边界…')}</span><span class="fd-revealed"><span class="fd-today">${t('Two metres short','少了两米')}</span><span class="fd-yesterday">${t('Yesterday’s loop','昨天刚刚好')}</span></span></h1>
    <div class="fd-pending">
      ${pip(t('Each peg marks another metre. How far can I go before I run out?', '每两个相邻木桩间隔一米。线用尽时，我会走到哪里？'))}
      <button type="button" class="btn fd-forward" data-fd="finish">${icon('next')}${t('Show the full count','直接看结果')}</button>
    </div>
    <div class="fd-revealed">
      <div class="fd-today">
        ${pip(observation(t,s))}
        ${equation(c,false)}
        <p class="fd-verdict">${t('Area fell from 16 to 15 m². Perimeter rose from 16 to 18 m.', '面积从 16 m² 减到 15 m²。周长却从 16 米增到 18 米。')}</p>
      </div>
      ${yesterdayProof(c)}
      <div class="actions fd-compare">
        <button class="btn primary" type="button" data-fd="repair">${t('Fix it in one move','试试一步修好')}${icon('arrow')}</button>
        <button class="fd-link" type="button" data-fd="compare">${icon('eye')}<span>${t('Show yesterday','看看昨天')}</span></button>
      </div>
    </div>`;
}

function boardFooter(c, s, shape, original) {
  const {t, icon} = c;
  if (picking(s)) return `
    <div class="fd-switch" role="group" aria-label="${t('Compare fields','对照两块地')}">
      <button type="button" data-fd="old" aria-pressed="${original}">${t('Yesterday','昨天')} <b>16 m²</b></button>
      <button type="button" data-fd="today" aria-pressed="${!original}">${t('Today','今天')} <b>15 m²</b></button>
    </div>`;
  if (s.step === 'wind') return `
    <div class="fd-winder">
      <button class="btn icon" type="button" data-fd="replay" aria-label="${t('Replay yarn','重新放线')}">${icon('reset')}</button>
      <div class="fd-measureline"><input type="range" min="0" max="16" step="1" value="0" id="fd-ruler" aria-label="${t('Metres of yarn used','已用红线的米数')}"/></div>
      <b class="fd-remaining"><span>0</span> / 16 m</b>
    </div>`;
  return `<div class="fd-summary">
    <span>${t('Grass','草地')} <b>${shape.area} m²</b></span>
    <span>${t('Edge','边界')} <b>${shape.perimeter} m</b></span>
    <span>${t('Yarn','红线')} <b>16 m</b></span>
  </div>`;
}

function hints(t) {
  return [
    t('Think about the new gap you’ll leave behind. How many old edges disappear? How many new ones appear?', '填好缺口后，再看看你取走草皮的地方。哪些边会消失？哪些边会露出来？'),
    t('The pale stitches mark the original square. Count how many sides of each patch lie on its outside rim.', '沿着方形外框数数，每一块草皮有几条边在外圈？'),
    t('Look for a patch with two neighbours. Lift one of the four outlined patches.', '找一块只有两个共边邻居的草皮。试着移走描边的四块中的一块。')
  ];
}
function challenge(c,s) {
  const {t, icon, pip} = c;
  return `<div class="eyebrow">${t('One move only', '只能移动一次')}</div>
    <h1 tabindex="-1">${t('Can you close the loop?', '能把线接上吗？')}</h1>
    ${pip(t('I only have 16 m of yarn. Can you fit all 15 patches inside it?', '我只有 16 米线。你能把 15 块草皮都围起来吗？'))}
    <p class="fd-verdict">${t('Move one patch into the gap. Keep the grass connected along full edges. Touching at corners doesn’t count.', '把一块草皮移进缺口。所有草皮要靠完整的边连在一起，只碰到角不算。')}</p>
    <div class="fd-guidance">
      <p data-status="pick">${icon('pin')} ${t('Drag a patch, or tap it and then the gap.', '拖动任意一格，或先点草皮，再点缺口。')}</p>
      <div data-status="drop" hidden>
        <button type="button" class="btn green" data-fd="drop">${t('Fill the gap','放进缺口')}${icon('check')}</button>
        <button type="button" class="fd-link" data-fd="deselect">${t('Cancel','取消')}</button>
      </div>
      <p data-status="reverse" hidden>${t('Now pick the patch to move into this gap.', '现在点选要移到这里的草皮。')}</p>
    </div>
    <div class="fd-tools">
      <button type="button" class="btn small" data-fd="hint">${icon('hint')} <span></span></button>
      <button type="button" class="fd-link" data-fd="look">${icon('prev')}${t('Watch again', '再看一次')}</button>
    </div>
    <p class="fd-hintbox" hidden></p>`;
}
function outcome(c,shape) {
  const {t,icon,pip} = c;
  if (!shape.fits) {
    const inside = shape.loops.length > 1;
    return `<div class="eyebrow">${t('A new clue','新线索')}</div>
      <h1 tabindex="-1">${inside?t('An extra loop','里面多了一圈'):t('The gap moved','缺口换了位置')}</h1>
      ${pip(inside?t('The outer loop took all 16 m. We need 4 m more to fence off the hole inside.', '外圈正好用了 16 米线，里面的洞还要再围 4 米。'):t('The new gap has three edges too. All the way around, that’s still 18 m.', '新的缺口也露出了三条边，还是需要 18 米。'))}
      <p class="fd-verdict">${t('Try a patch with fewer neighbours. Which patch leaves the fewest edges exposed?', '换一块邻居更少的草皮。移走哪一块，露出的边最少？')}</p>
      <button type="button" class="btn primary" data-fd="retry">${icon('reset')}${t('Undo & retry','撤销再试')}</button>`;
  }
  return `<div class="eyebrow fd-solved">${icon('check')} ${t('Loop closed','首尾相接')}</div>
    <h1 tabindex="-1">${t('Just enough!', '一米不差！')}</h1>
    ${pip(t('You moved a corner! Same 15 patches, two fewer metres of fence.', '你移走了角上的一格！还是 15 块草皮，围栏却省下了两米。'))}
    ${equation(c,true)}
    <div class="actions fd-next">
      <button type="button" class="btn primary" data-fd="rect">${t('Hear Pip’s objection', '听听 Pip 的疑问')}${icon('arrow')}</button>
      <button type="button" class="fd-link" data-fd="another">${icon('reset')}${t('Try another','换个解法')}</button>
    </div>
    <details class="fd-proof">
      <summary>${t('Why are there four solutions?', '为什么正好有四种解？')}</summary>
      <p>${t('Filling the gap leaves one empty square in a 4 × 4 board. A missing corner swaps two outside edges for two new ones. A missing side patch swaps one for three. A hole in the middle adds four. Only the four corners keep the perimeter at 16 m.', '填上缺口后，4 × 4 拼板仍然空一格。角上缺一格，去两条边、加两条边。边上缺一格，去一条、加三条。里面缺一格，直接多四条边。只有四个角能保持 16 米周长。')}</p>
      <p>${t('Could you put a patch outside the board? Each occupied row contributes at least two vertical edges. Each occupied column adds at least two horizontal edges. One move cannot empty any of our four rows or four columns. Adding even one row or column would need at least 2 × (4 + 5) = 18 m.', '能把草皮挪到拼板外吗？每个有草的行至少贡献两条竖边，每个有草的列至少贡献两条横边。移动一块，不能清空原来四行四列中的任何一行或一列。哪怕只增加一行或一列，至少也要 2 × (4 + 5) = 18 米。')}</p>
    </details>`;
}

function content(c, s, shape) {
  if (picking(s)) return choose(c,s);
  if (s.step === 'wind') return explanation(c,s);
  if (s.step === 'repair') return challenge(c,s);
  return outcome(c,shape);
}

function alt(t, s, shape, original) {
  if (original) return t('Yesterday. A square four metres on each side, surrounded by 16 m of yarn.', '昨天的正方形，边长 4 米，红线刚好围满 16 米。');
  if (picking(s)) return t('Today. One 1 m² patch is missing from the bottom row, third from the left. Red yarn shows yesterday’s square.', '今天，最下一行左起第三块草皮空着，每格 1 平方米。红线表示昨天的正方形。');
  if (s.step === 'wind') return t('A metre between pegs. The last two edges of the notch are uncovered when all 16 m are used.', '相邻木桩间隔 1 米。16 米线全部用尽，缺口里还有两条边露在外面。');
  if (s.step === 'repair') return t('Move a patch to the gap in row four, column three.', '请把一格草皮移到第 4 行第 3 列的缺口。');
  const [x,y] = xy(shape.from);
  return t(`Empty at row ${y+1}, column ${x+1}. This boundary needs ${shape.perimeter} metres.`,
    `第 ${y+1} 行第 ${x+1} 列空着。周长 ${shape.perimeter} 米。`);
}

export function mount(root, c) {
  const s = c.state.field, {t} = c;
  let original = false, selected = null, dragging = null, dialDrag = null;
  let anim = 0, ignorePointerUntil = 0, hintShown = 0;
  const q = css => root.querySelector(css);
  const all = css => root.querySelectorAll(css);
  const stop = () => { cancelAnimationFrame(anim); anim = 0; };
  const listeners = new AbortController();
  const on = (type, fn) => root.addEventListener(type, fn, {signal: listeners.signal});
  const destroy = () => { listeners.abort(); stop(); };
  c.signal?.addEventListener('abort', destroy, {once:true});
  const announce = text => { const live = q('.fd-live'); if (live) live.textContent = text; };

  if (!steps.includes(s.step)) s.step = 'guess';
  if (s.locked && picking(s)) s.step = 'wind';
  if ((s.step === 'retry' || s.step === 'fixed') && !move(s.moved)) s.step = 'repair';
  if (!s.locked && !picking(s)) s.step = 'guess';
  if (!Number.isInteger(s.attempts) || s.attempts < 0) s.attempts = 0;
  if (!Number.isInteger(c.state.hints.field) || c.state.hints.field < 0) c.state.hints.field = 0;

  function focusHeading(keepBoard = false) {
    const heading = q('h1');
    if (!heading) return;
    (s.step === 'repair' ? q('.fd-hit') : heading).focus({preventScroll:true});
    // On a phone, bring the board back into view before the yarn starts.
    const anchor = keepBoard ? q('.fd-art') : heading;
    const bounds = anchor.getBoundingClientRect();
    if (bounds.top < 45 || bounds.bottom > innerHeight) {
      anchor.scrollIntoView({block:'start', behavior:c.reduced()?'instant':'smooth'});
    }
  }

  function renderBoard(shape) {
    const mode = picking(s) ? 'ask' : s.step === 'wind' ? 'wind' : s.step === 'repair' ? 'repair' : 'result';
    const box = q('.fd-board');
    box.className = 'fd-board';
    box.innerHTML = drawBoard({t, mode, shape, original});
    const note = q('.fd-description');
    note.textContent = alt(t,s,shape,original);
    const foot = q('.fd-footer');
    if (s.step === 'wind' && foot.querySelector('.fd-winder')) return;
    if (picking(s) && foot.querySelector('.fd-switch')) {
      q('[data-fd="old"]').setAttribute('aria-pressed', String(original));
      q('[data-fd="today"]').setAttribute('aria-pressed', String(!original));
    } else foot.innerHTML = boardFooter(c,s,shape,original);
  }

  function render(focus = true) {
    stop();
    const shape = s.step === 'retry' || s.step === 'fixed' ? move(s.moved) : today;
    selected = null;
    dragging = null;
    dialDrag = null;
    if (!picking(s)) original = false;
    const old = q('.fd-root');
    if (!old) root.innerHTML = `<div class="fd-root stage-grid">
      <figure class="fd-figure">
        <div class="fd-board"></div>
        <figcaption><span class="sr-only fd-description"></span><div class="fd-footer"></div></figcaption>
      </figure>
      <div class="fd-copy"></div>
      <div class="sr-only fd-live" role="status" aria-live="polite"></div>
    </div>`;
    const scene = q('.fd-root');
    const keep = old && picking(s) && ['guess','reason','confidence'].includes(scene.dataset.step);
    scene.dataset.step = s.step;
    scene.classList.remove('fd-ready','fd-looking-back');
    if (!keep) renderBoard(shape);
    const panel = q('.fd-copy');
    panel.innerHTML = `<div class="fd-fade">${content(c, s, shape)}</div>`;
    if (s.step === 'repair') hintUI();
    if (s.step === 'confidence') setLevel(s.confidence);
    if (s.step === 'wind') {
      if (s.unwound) windTo(SPOOL);
      else play();
    }
    if (focus) focusHeading(['wind','repair','retry','fixed'].includes(s.step));
  }

  function advance(step, sound = 'tap') {
    s.step = step;
    if (sound) c.sound(sound);
    c.save();
    render();
  }

  function windTo(metres) {
    const range = q('#fd-ruler');
    if (!range) return;
    const rounded = metres >= SPOOL ? SPOOL : Math.floor(metres);
    range.value = String(rounded);
    range.setAttribute('aria-valuetext',t(`${rounded} metres of 16`, `16 米中的 ${rounded} 米`));
    range.parentElement.style.setProperty('--fd-range', (metres / SPOOL * 100) + '%');
    q('.fd-remaining span').textContent = String(rounded);
    updateTrace(q('.fd-board'),metres,original);
    if (metres >= SPOOL && !q('.fd-root').classList.contains('fd-ready')) {
      q('.fd-root').classList.add('fd-ready');
      if (!s.unwound || anim) {
        c.sound('reveal');
        announce(t('Two metres short. The new edge needs 18 m.', '还差两米，新的边界需要 18 米。'));
      }
      s.unwound = true;
      c.save();
    }
  }

  function compareDay(showOld) {
    const metres = Number(q('#fd-ruler').value);
    original = showOld;
    q('.fd-root').classList.toggle('fd-looking-back', original);
    renderBoard(today);
    windTo(metres);
    q('[data-fd="compare"] span').textContent = original ? t('Show today','看看今天') : t('Show yesterday','看看昨天');
    announce(q('.fd-description').textContent);
  }

  function play() {
    stop();
    if (original) compareDay(false);
    q('.fd-root').classList.remove('fd-ready');
    if (c.reduced()) {
      windTo(SPOOL);
      return;
    }
    windTo(0);
    const start = performance.now();
    let prev = 0;
    c.sound('thread');
    function frame(now) {
      if (!q('#fd-ruler') || listeners.signal.aborted) return;
      const u = Math.min(1, Math.max(0, (now-start)/2700));
      const scaled = u < .8 ? u/.9 : 1-Math.pow(1-u,2)/.36;
      const d = Math.min(SPOOL, SPOOL * scaled);
      if (Math.floor(d/3) !== prev && d < SPOOL) {
        c.sound('thread');
        prev = Math.floor(d/3);
      }
      windTo(d);
      if (u < 1) anim = requestAnimationFrame(frame);
      else anim = 0;
    }
    anim = requestAnimationFrame(frame);
  }

  function hintUI() {
    const control = q('[data-fd="hint"]');
    const shown = Math.min(hintShown, 3);
    control.querySelector('span').textContent = shown === 3 ? t('Hide hints','收起提示')
      : t(`Hint ${shown+1} of 3`, `提示 ${shown+1} / 3`);
    const box = q('.fd-hintbox');
    box.hidden = !shown;
    box.textContent = shown ? hints(t)[shown-1] : '';
    q('.fd-board').classList.toggle('fd-emphasis',shown >= 2);
    q('.fd-board').classList.toggle('fd-corners',shown === 3);
  }

  function pick(i, sound = true) {
    selected = i;
    for (const b of all('[data-cell]')) {
      b.setAttribute('aria-pressed', String(Number(b.dataset.cell) === i));
    }
    for (const tile of all('.fd-square')) tile.classList.toggle('fd-lift', Number(tile.dataset.pos) === i);
    const isTile = i !== null && i !== GAP;
    q('.fd-board').classList.toggle('fd-loaded',isTile);
    q('.fd-board').classList.toggle('fd-reverse', i === GAP);
    for (const el of all('[data-status]')) {
      el.hidden = el.dataset.status !== (isTile ? 'drop' : i===GAP ? 'reverse' : 'pick');
    }
    if (sound) c.sound(i === null ? 'undo' : 'pick');
    if (!dragging && i!==null) announce(i===GAP ? t('Now choose a patch.', '接着选择一块草皮。') : t('Patch selected. Choose the gap or press Fill the gap.', '草皮已选中。点选缺口或按放进缺口。'));
  }

  function settle(tile, from, dragged) {
    if (!tile || c.reduced()) return;
    const [x,y] = xy(from), [a,b] = xy(GAP);
    const dx = dragged ? 0 : (x-a)*100, dy = dragged ? 0 : (y-b)*100;
    // Lift the moving patch above the rope, then tuck it back beneath it.
    const slot = tile.parentNode, next = slot.nextSibling, map = slot.parentNode;
    map.append(slot);
    const frames = [
      {transform:`translate(${dx}px, ${dy-8}px)`},
      {transform:`translate(${dx*.53}px, ${dy*.53-(dragged?9:40)}px)`, offset:.42},
      {transform:'translateY(3px)', offset:.86},
      {transform:'translateY(0)'}
    ];
    const animation = tile.animate(frames,{duration:dragged?185:370,easing:'ease-in-out'});
    animation.onfinish = () => {
      if (map.isConnected && next?.parentNode === map) map.insertBefore(slot,next);
    };
  }

  function attempt(i, dragged = false) {
    const shape = move(i);
    if (!shape) return;
    s.attempts++;
    if (shape.fits) {
      s.done = true;
      s.solution = i;
    }
    s.moved = i;
    advance(shape.fits ? 'fixed' : 'retry', shape.fits ? 'win' : 'drop');
    settle(q(`[data-pos="${GAP}"]`), i, dragged);
    announce(shape.fits?t('It fits! 15 square metres, 16 metres around.', '围好了！15 平方米，只用 16 米线。')
      : t(`This move needs ${shape.perimeter} metres. Undo and try again.`, `这一步需要 ${shape.perimeter} 米。可以撤销再试。`));
  }

  function setCursor(i, focus=false) {
    for (const b of all('[data-cell]')) b.tabIndex = Number(b.dataset.cell) === i ? 0 : -1;
    if (focus) q(`[data-cell="${i}"]`).focus({preventScroll:true});
  }

  function chooseCell(i) {
    setCursor(i);
    if (selected === i) pick(null);
    else if (i === GAP && selected !== null) attempt(selected);
    else if (selected === GAP) attempt(i);
    else pick(i);
  }

  function setLevel(level, commit = false) {
    for (const btn of all('[data-level]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.level === level));
    }
    q('.fd-dial').style.setProperty('--fd-level', levels.indexOf(level));
    q('.fd-knob').hidden = !level;
    q('[data-fd="trace"]').disabled = !level;
    if (commit && level) {
      s.confidence = level;
      c.sound('pick');
      c.save();
    }
  }

  function onClick(ev) {
    const b = ev.target.closest('button');
    if (!b || !root.contains(b) || b.disabled) return;
    const {fd, cell, answer, level} = b.dataset;
    if (cell !== undefined && s.step === 'repair') {
      if (ev.detail && performance.now() < ignorePointerUntil) return;
      chooseCell(Number(cell));
      return;
    }
    if (s.step === 'guess' && isAnswer(prediction,answer)) {
      if (s.answer !== answer) {
        delete s.reason;
        delete s.confidence;
      }
      s.answer = answer;
      advance('reason');
      return;
    }
    if (s.step === 'reason' && isAnswer(reason,answer)) {
      if (s.reason !== answer) delete s.confidence;
      s.reason = answer;
      advance('confidence');
      return;
    }
    if (s.step === 'confidence' && isAnswer(confidence, level)) {
      if (!ev.detail || performance.now() >= ignorePointerUntil) setLevel(level,true);
      return;
    }
    switch (fd) {
      case 'old':
      case 'today': {
        if ((fd==='old') === original) return;
        original = fd === 'old';
        renderBoard(today);
        c.sound(original?'drop':'pick');
        announce(q('.fd-description').textContent);
        const patch = q(`[data-pos="${GAP}"]`);
        if (patch && !c.reduced()) patch.animate([{transform:'translateY(-14px)',opacity:.5},{transform:'translateY(0)',opacity:1}],{duration:230});
        break;
      }
      case 'edit': advance('guess', 'undo'); break;
      case 'back': advance('reason', 'undo'); break;
      case 'trace':
        if (!s.answer || !s.confidence || !s.reason) return;
        s.locked = true;
        s.unwound = false;
        advance('wind', null);
        break;
      case 'finish':
        stop();
        windTo(SPOOL);
        q('[data-fd="repair"]').focus({preventScroll:true});
        break;
      case 'replay': play(); break;
      case 'compare':
        compareDay(!original);
        c.sound(original?'drop':'pick');
        break;
      case 'look':
        s.unwound = false;
        advance('wind', null);
        break;
      case 'repair':
      case 'another':
      case 'retry':
        advance('repair',fd==='repair'?'tap':'undo');
        break;
      case 'hint':
        if (hintShown < 3) {
          c.state.hints.field++;
          hintShown++;
          c.sound('tap');
          c.save();
        } else hintShown=0;
        hintUI();
        announce(q('.fd-hintbox').textContent);
        break;
      case 'deselect': pick(null); break;
      case 'drop': if (selected!==null) attempt(selected); break;
      case 'rect': c.sound('tap'); c.go('rect'); break;
    }
  }

  function navigate(ev) {
    if (ev.key === 'Escape' && dialDrag) releaseDrag(true);
    if (s.step === 'confidence' && ev.target.matches('[data-level]')) {
      const index = levels.indexOf(ev.target.dataset.level);
      const target = {ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:levels.length-1}[ev.key];
      if (typeof target === 'number') {
        ev.preventDefault();
        const level = levels[Math.max(0,Math.min(levels.length - 1,target))];
        setLevel(level,true);
        q(`[data-level="${level}"]`).focus({preventScroll:true});
      }
    }
    if (s.step !== 'repair') return;
    if (ev.key === 'Escape') {
      if (dragging) releaseDrag(true);
      if (selected !== null) pick(null);
      return;
    }
    const cell = ev.target.closest('[data-cell]');
    if (!cell) return;
    const current = Number(cell.dataset.cell), [x,y] = xy(current);
    switch (ev.key) {
      case 'ArrowLeft': setCursor(x>0?current-1:current,true); break;
      case 'ArrowRight': setCursor(x<SIZE-1?current+1:current,true); break;
      case 'ArrowUp': setCursor(y>0?current-SIZE:current,true); break;
      case 'ArrowDown': setCursor(y<SIZE-1?current+SIZE:current,true); break;
      case 'Home': setCursor(0,true); break;
      case 'End': setCursor(15,true); break;
      default: return;
    }
    ev.preventDefault();
  }

  function local(ev) {
    const matrix = q('.fd-map')?.getScreenCTM();
    return matrix ? new DOMPoint(ev.clientX,ev.clientY).matrixTransform(matrix.inverse()) : null;
  }
  function overGap(p) {
    const [x,y] = xy(GAP);
    return p && p.x >= x*100 && p.x < (x+1)*100 && p.y >= y*100 && p.y < (y+1)*100;
  }
  function startDrag(ev) {
    if (ev.target.id === 'fd-ruler') {
      stop();
      return;
    }
    if (dragging || dialDrag || ev.button !== 0 || !ev.isPrimary) return;
    const dialButton = ev.target.closest('[data-level]');
    if (dialButton && s.step === 'confidence') {
      dialButton.setPointerCapture(ev.pointerId);
      dialDrag = { button:dialButton, id:ev.pointerId, x:ev.clientX, active:false };
      return;
    }
    const b = ev.target.closest('[data-cell]');
    if (!b || s.step !== 'repair') return;
    const from = Number(b.dataset.cell);
    setCursor(from);
    if (from === GAP) return;
    const p = local(ev);
    if (!p) return;
    b.setPointerCapture(ev.pointerId);
    dragging = { from, button:b, id:ev.pointerId, x:p.x, y:p.y, active:false };
  }

  function trackDrag(ev) {
    if (dialDrag && ev.pointerId === dialDrag.id) {
      if (!dialDrag.active && Math.abs(ev.clientX-dialDrag.x)<5) return;
      dialDrag.active = true;
      const dial = q('.fd-dial'), bounds = dial.getBoundingClientRect();
      const level = Math.min(2,Math.max(0,3*(ev.clientX - bounds.left)/bounds.width - .5));
      dialDrag.level = levels[Math.round(level)];
      setLevel(dialDrag.level);
      dial.style.setProperty('--fd-level',level);
      dial.classList.add('fd-sliding');
      return;
    }
    if (!dragging || ev.pointerId !== dragging.id) return;
    const {from,x,y} = dragging;
    const p = local(ev);
    if (!p) return;
    if (!dragging.active) {
      if (Math.hypot(p.x-x,p.y-y) < 9) return;
      dragging.active = true;
      pick(from);
      q('.fd-ghost').innerHTML = `<use href="#fd-tuft-${from}"/>`;
      q('.fd-board').classList.add('fd-dragging');
    }
    ev.preventDefault();
    const [u,v] = xy(from);
    q('.fd-ghost').setAttribute('transform', `translate(${u*100+p.x-x} ${v*100+p.y-y-8})`);
    q('.fd-board').classList.toggle('fd-over',overGap(p));
  }

  function releaseDrag(cancel, ev) {
    if (dialDrag && (!ev || dialDrag.id === ev.pointerId)) {
      const {active,id,button,level} = dialDrag;
      dialDrag = null;
      if (button.hasPointerCapture(id)) button.releasePointerCapture(id);
      if (active) {
        ignorePointerUntil = performance.now() + 140;
        q('.fd-dial').classList.remove('fd-sliding');
        setLevel(cancel?s.confidence:level,!cancel);
      }
      return;
    }
    if (!dragging || (ev && ev.pointerId !== dragging.id)) return;
    const { active, from, id, button } = dragging;
    dragging = null;
    if (button.hasPointerCapture(id)) button.releasePointerCapture(id);
    if (!active) return;
    ignorePointerUntil = performance.now() + 140;
    q('.fd-board').classList.remove('fd-over','fd-dragging');
    q('.fd-ghost').replaceChildren();
    if (!cancel && overGap(local(ev))) attempt(from,true);
    else {
      pick(null);
      if (!cancel) announce(t('Drop into the empty square.', '请放进空格。'));
    }
  }

  on('click',onClick);
  on('input',ev => {
    if (ev.target.id !== 'fd-ruler') return;
    stop();
    windTo(Number(ev.target.value));
  });
  on('keydown',navigate);
  on('pointerdown',startDrag);
  on('pointermove',trackDrag);
  on('pointerup',ev=>releaseDrag(false,ev));
  on('pointercancel',ev=>releaseDrag(true,ev));
  on('lostpointercapture',ev=>releaseDrag(true,ev));
  render(false);
  return destroy;
}
