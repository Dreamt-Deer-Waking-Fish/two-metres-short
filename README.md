# Two Metres Short

[简体中文](README.zh-CN.md) · [45-minute lesson](docs/classroom/Classroom.md) · [Teacher pack](docs/classroom/Teacher-pack.pdf) · [Student sheets](docs/classroom/Pupil-sheets.pdf) · [Mathematics](docs/Mathematics.md) · [Verification](docs/Verification.md)

![Pip holds the snapped end of a red thread in a felt meadow.](docs/images/Two-Metres-Short.jpg)

**A field mystery for ages 11–15.** Pip has 16 metres of yarn and a smaller field than yesterday. Predict what happens, trace the boundary and move a single square of turf. Then ask whether the rule that failed for that field can survive for rectangles.

The central question is what a pupil can conclude from examples. The game makes room for a valid exception, a finite proof by exhaustion and a general argument. Those are three different achievements.

## Start playing

With Node.js 22 or newer, run this from the project folder. Playing needs no dependency installation.

```sh
npm start
```

Open [the story](http://127.0.0.1:41833/) or [the guided tour](http://127.0.0.1:41833/?judge=1#field) on that computer. To choose a different port, run `node serve.mjs 41834` and change the URL accordingly. This small local server binds to the loopback address only.

If you have **Two-Metres-Short.html**, open it directly in a modern browser. It contains the art, fonts, logic and styles. The source file `index.html` loads ES modules and needs a web server. The portable file is a separate build.

## One question to try

1. In **90-sec tour**, open **2 Build**. Set the sides to 8 m and 2 m, then choose **Test my plot**.
2. Compare 20 m of fence with the original 16 m. Both areas are 16 m². Would you count the pair against a claim of *strictly* more land?
3. Visit **3 572 cases**. Look for your 2 × 8 pair. Reveal the complete archive. There are 572 supporting pairs, 6 area ties and 18 decreases. The 34 tied perimeters are set aside.
4. Open **4 Unroll**. All 98 comparisons pass for integer sides from 4 through 8. Unroll to 9, allow equal areas, then unroll to 10.
5. At **5 Proof**, pull the fields together. Pin one side for a strip argument or compare similar shapes. **Record** shows a sample notebook. Leave the tour to return to your own story.

The five bookmarks can be used in any order. The tour fills in missed steps with examples. It is self-paced and keeps separate progress.

![Three equal increases in perimeter produce area changes of minus one, zero and plus one square metre.](docs/images/07-one-pull.jpg)

## For the classroom

- Use **Start the case** for an independent run. Predict, choose a reason and signal confidence before revealing the boundary. The notebook opens all chapters.
- Drag a patch or select a patch and use the labelled destination. Tab moves between controls, Enter or Space chooses, and arrows move sliders and the wall cursor. Settings include English, Simplified Chinese, sound effects and reduced motion.
- Use **On your own** for two new cuts and a multiplication question. **My reasoning card** separates first attempts and retries. Print it or save a script-free HTML copy. The [sample reasoning card](docs/classroom/Reasoning-card.pdf) shows a simulated attempt. Ask for an explanation in the pupil’s own words.
- In **Make a mystery**, supply a supporting example and an exception. To solve an existing challenge choose **Enter a code** and try `P1-788J-UCDR`. Against 6 × 8, either 4 × 11 or 4 × 12 works. Change to `P1-388J-UCDM` and only 4 × 11 survives. Why?
- [Assessment and scoring](docs/classroom/Assessment.md) includes the baseline, exit task, one-week check and proposed comparison. Give pupils only the relevant page of the [student sheets](docs/classroom/Pupil-sheets.pdf). The teacher pack includes solutions.

## Data and limits

There are no accounts, analytics, requests to an AI service or remote assets. The game uses the current browser’s local storage for preferences and one story. On a shared device, save the intended work before **Start again**. Browser policies and private windows may prevent persistence, especially for local files. Downloaded or printed copies are independent.

A puzzle code carries the bounds, claim, given plot and maker’s examples. It is a compact encoding, so a recipient can decode it. It contains no notebook history. A hosted build also offers a link. The offline edition uses codes.

The explorer checks whole sides between 1 and 15 m. It evaluates only the conditions exposed by its controls. Confidence is a self-report. A completed screen cannot establish that a learner independently produced a proof. There has been no classroom effectiveness trial.

## Build and verify

The optional development tools are pinned in `package-lock.json`. esbuild bundles the portable HTML. Playwright drives the browser checks, and axe-core checks selected accessibility rules. Use Node.js 24 for these tools. Installation and browser downloads require a connection.

```sh
npm test
npm ci
npm run pack:offline
node pack.mjs dist/Two-Metres-Short.zh-CN.html --zh
```

The English build is written to `dist/Two-Metres-Short.html`. See [verification notes](docs/Verification.md) for browser commands and coverage. To serve the source as a static site, keep `index.html`, `src/` and `assets/` together under one directory. No backend, credentials or environment file is needed.

| Files | Responsibility |
| --- | --- |
| `src/main.js`, `navigation.js`, `activation.js` | Story and sample progress, language, navigation and repeated-input protection |
| `src/field*`, `rect*`, `math.js`, `wall*`, `lab*` | Boundary counting, rectangle construction, enumeration and evidence |
| `src/proof*`, `peg.js` | Linked geometry, scaling, fixed-side argument and extension |
| `src/exam*`, `end-*`, `card*`, `workshop*` | Independent tasks, exact fractions, export and challenges |
| `assets/`, `src/art.js`, `src/foley.js` | Local artwork, fonts, vector details and generated interaction sounds |
| `docs/`, `verification/` | Teacher materials, derivations and executable checks |

[Design sources and credits](docs/Credits.md) include the educational rationale, AI assistance and font licences.
