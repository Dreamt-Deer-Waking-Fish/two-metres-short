# Verification notes

This record separates software checks from the [proposed classroom study](classroom/Assessment.md#proposed-comparison-study). The journeys are simulated. A browser passing a test says nothing about how many pupils learn from the activity.

## Reproduce the checks

Use Node.js 24. The test data are included. No accounts, keys or classroom information are needed.

```sh
npm test
npm ci
npx playwright install chromium firefox webkit
npm start
```

Keep the local server open and run the following in a second terminal in the same folder. On machines with an older Node release, use 24 for the optional development tools. The default origin is `http://127.0.0.1:41833/`. The optional environment variable `GAME_QA` sets an output folder for per-run JSON and generated cards. With that folder set, `--shots` also captures screenshots.

```sh
node verification/journey.cjs chromium firefox webkit
node verification/journey.cjs chromium firefox webkit --phone --zh
node verification/regression.cjs chromium firefox webkit
node verification/access.cjs
```

The optional `edge` channel requires the Microsoft Edge desktop browser to be installed. These commands select it explicitly.

```sh
node verification/journey.cjs edge
node verification/regression.cjs edge
node verification/access.cjs --edge
```

To test a standalone file, build it first and set `GAME_URL` to an absolute file URI. Example in PowerShell on Windows.

```powershell
npm run pack:offline
node pack.mjs dist/Two-Metres-Short.zh-CN.html --zh
$env:GAME_URL = ([uri](Resolve-Path 'dist/Two-Metres-Short.html').Path).AbsoluteUri
node verification/journey.cjs edge chromium firefox webkit
$env:GAME_URL = ([uri](Resolve-Path 'dist/Two-Metres-Short.zh-CN.html').Path).AbsoluteUri
node verification/journey.cjs edge --zh --motion
node verification/journey.cjs chromium firefox webkit --zh --phone
Remove-Item Env:GAME_URL
```

The flow opens the same entry point a pupil would use. It follows buttons, pointers, touch events and keyboard controls. It reads generated evidence and stored state to check outcomes. It never inserts answers into the notebook.

## What the 44 Node tests check

| Suite | Tests | Representative assertions |
| --- | ---: | --- |
| [Field](../verification/field.test.mjs) | 6 | Exposed sides, connectedness, internal holes, a second enumeration with a one-cell rim. Exactly four of 211 connected moves meet the budget. |
| [Enumeration](../verification/math.test.mjs) | 7 | Counts, ordered exceptions and an independent check of every one of the 120 whole-side intervals up to 15 m. |
| [Rectangles and conditions](../verification/rect.test.mjs) | 11 | Rotations, both comparisons, exclusions, map states, edge cases and replay. |
| [Wall and proofs](../verification/wall-proof.test.mjs) | 6 | The selected 573 and full 630, confidence and reason combinations, all 101 pull positions and algebraic extensions. |
| [Independent tasks](../verification/end.test.mjs) | 6 | Marked edges, exact fractions, first attempts, condition changes and challenge codes. |
| [Report and print](../verification/end-sheet.test.mjs) | 5 | First attempt versus retry, shown measurements, languages, reports and portable export. |
| [Activation](../verification/activation.test.mjs) | 3 | A replacement button under a double-click, intervening edits and intentional keyboard or repeated input. |

See [Mathematics](Mathematics.md) for the worked derivations and the boundary between enumeration and proof.

## Browser checks in the review build

| Entry | Browsers and conditions | Result |
| --- | --- | --- |
| Local site, English | Edge, Chromium, Firefox, WebKit, 1280 × 720 | Each completed 32 checkpoints. |
| Local site, Chinese | Chromium, Firefox, WebKit, 390 × 844 touch emulation | Each completed 32 checkpoints. |
| Standalone HTML, English | Edge, Chromium, Firefox, WebKit | Each completed 32 checkpoints. |
| Standalone HTML, Chinese | Edge with motion, plus Chromium, Firefox and WebKit with touch emulation | Each completed 32 checkpoints. |
| Repeated input | Edge, Chromium, Firefox, WebKit, standard and reduced motion | Eight runs completed. |
| Automated accessibility checks | Edge with axe-core on 21 desktop and 21 narrow-screen states | Zero detected violations or page-width overflows in the tested states. |

These rows cover overlapping scenarios. Each count describes one simulated journey.

- [Full journey](../verification/journey.cjs) deliberately starts with an incorrect prediction, tries an interior hole, asks for a hint and makes a valid repair. It verifies the pupil’s own rectangle, the archive, the map changes and the weaker rule, both visual arguments, two independent tasks, a saved report, an alternative challenge answer, reload, tour isolation and reset.
- [Regression route](../verification/regression.cjs) repeats the first prediction and the 9 m reveal with fast and delayed double-clicks. It also follows a pupil-built 2 × 8 tie through the wall and record, switches language while a pair is selected and returns to the original story. Keyboard activation remains available.
- [Accessibility sample](../verification/access.cjs) checks representative states rather than every permutation. The textures and gradients need manual contrast checks. No WCAG certification, physical-phone testing or screen-reader user study is claimed.

## Defects caught during review

A 4 × 6.1 rectangle can defeat a carelessly worded 4–8 m claim. The game now states the whole-metre restriction. A guided-tour jump used to substitute a sample pair for the player’s construction. The record now retains the chosen pair. A new choice under a double-click could also receive an unintended answer. The guard recognises browser click counts and recent same-position activations while allowing deliberate edits. Finally, a resting pointer could make a lifted button oscillate in WebKit. The hover target now covers its original edge.

## What remains unknown

The game has not been tested with a real class. A reasoning card records selections and measurements. It cannot tell whether a pupil can produce a new explanation without prompts. The proposed measurement uses unseen tasks and separates prompted work from independent work.
