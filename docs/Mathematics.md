# Two Metres Short | Mathematics and verification

**Can a longer fence enclose less land?** Yes, even for rectangles. The interesting question is which restrictions change the answer. The map checks finite sets of whole-metre rectangles. The two proofs below apply to all positive real side lengths.

## 1. Why exactly four repairs work

A patch is a unit square. Count every exposed edge, including edges around a hole. If N squares share E full edges, the perimeter is 4N − 2E metres. Corner contact alone gives no connection.

The original 4 × 4 field needs 16 m. Removing a non-corner patch from the bottom edge removes one outside edge and exposes three. The remaining 15 m² need **18 m**.

Moving one patch into the gap leaves a single vacancy. Compare the result with the full square.

| New vacancy | Available moves | Fence calculation |
| --- | ---: | --- |
| Corner | 4 | 16 − 2 + 2 = 16 m |
| Other non-corner edge | 7 | 16 − 1 + 3 = 18 m |
| Interior | 4 | 16 + 4 = 20 m |

**Could an off-board move work?** Each occupied row contributes at least two exposed vertical edges and each occupied column at least two horizontal edges. Removing one more patch cannot empty any of the four original rows or columns. Placing it outside the board would therefore give at least nine occupied rows and columns combined, requiring at least 18 m. The gap is the only possible destination within budget.

[The field tests](../verification/field.test.mjs) check all 15 moves and independently search the surrounding one-cell rim. Any farther placement would be disconnected. Across 211 connected relocations, exactly the four corners succeed.

## 2. The precise claim

Write P = 2(x + y) and A = xy. The first claim is **if P₂ > P₁, then A₂ > A₁**. A counterexample needs a strictly longer fence and A₂ ≤ A₁. The weaker claim replaces the conclusion by A₂ ≥ A₁, so only a decrease defeats it. Equal perimeters never trigger either claim.

For the two construction puzzles, the new rectangle must beat the given square’s perimeter. Write its whole-metre sides as x ≤ y. Whenever both sides are at least m, expanding (x − m)(y − m) ≥ 0 gives **xy ≥ m(x + y) − m²**.

- **4 × 4, sides 1–8.** We need x + y ≥ 9 and xy ≤ 16. If x ≥ 3, the bound gives xy ≥ 18. Trying x = 1 and 2 leaves exactly **1 × 8, 2 × 7 and 2 × 8**. The last uses 20 m of fence for the same 16 m².
- **5 × 5, sides 3–8.** We need x + y ≥ 11 and xy ≤ 25. If x ≥ 4, the bound gives xy ≥ 28. Hence x = 3 and y = 8. Without the fixed square, 4 × 6 to 3 × 8 is another strict counterexample in this range.

## 3. How to reproduce the wall and map

[The enumerator](../src/math.js) generates each rectangle once, with integer sides L ≤ x ≤ y ≤ H and 1 ≤ L ≤ H ≤ 15. For d = H − L + 1 there are R = d(d + 1)/2 shapes, including squares. Form R(R − 1)/2 unordered pairs of distinct shapes. Set equal perimeters aside. Put the shorter perimeter first in every other pair and count the sign of A₂ − A₁.

| Whole sides (m) | Shapes | All pairs | Equal P | Compared | Area up | Area equal | Area down |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1–8 | 36 | 630 | 34 | 596 | 572 | 6 | 18 |
| 3–8 | 21 | 210 | 13 | 197 | 195 | 1 | 1 |
| 4–8 | 15 | 105 | 7 | 98 | 98 | 0 | 0 |
| 4–9 | 21 | 210 | 13 | 197 | 196 | 1 | 0 |
| 4–10 | 28 | 378 | 22 | 356 | 353 | 2 | 1 |

The wall first selects 572 supporting pairs and then adds the player’s pair. Those 573 belong to the same archive of 630. There are **6 + 18 = 24** strict counterexamples. One is enough to refute *always*.

**A hand check of the 98 successes.** For each larger side sum s, the greatest area at a smaller sum is floor((s − 1)²/4), attained by balancing the sides. The smallest area at sum s comes from spreading the sides as far apart as 4–8 allows.

| s | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Greatest area below s | 16 | 20 | 25 | 30 | 36 | 42 | 49 | 56 |
| Least area at s | 20 | 24 | 28 | 32 | 40 | 48 | 56 | 64 |

Every column has a strict gap. This proves the finite claim. Fractional sides change it even within the same bounds. A 5 × 5 plot has P = 20 and A = 25, whereas 4 × 6.1 has P = 20.2 and A = 24.4.

**The two reversals.** At 9 m, 6 × 6 to 4 × 9 raises P from 24 to 26 but leaves A at 36. Allow equality and all 197 comparisons pass. At 10 m, 6 × 7 to 4 × 10 raises P from 26 to 28 while A falls from 42 to 40.

**Filters and ranking.** The map can require one rectangle in either position, omit one unordered pair, and compare all shapes, shapes sharing a side length or similar shapes. Similarity uses exact cross-products after rotation. With no other filters, 1–8 m gives 224 shared-side pairs and 38 similar pairs. An empty comparison set displays no example. Omitting the 4–9 m exception leaves 196 successes under a different condition.

Exceptions are ordered by the largest side needed, then perimeter gap, absolute area gap and finally the four normalised dimensions in order. This puts 4 × 6 before 5 × 5 when both are compared with 3 × 8. [Independent enumeration](../verification/math.test.mjs) checks all 120 possible intervals and both comparison rules. [Map tests](../verification/rect.test.mjs) check restrictions, exclusions and replay.

## 4. One pull, three area changes

At slider position q from 0 to 100, let u = q/100. A square of side n becomes (n − 2u) × (n + 3u).

**ΔP = 2u** and **ΔA = u(n − 6u)**.

At full extension, n = 5, 6 and 7 give 3 × 8, 4 × 9 and 5 × 10. All gain 2 m of fence. Their areas change by −1, 0 and +1 m² respectively. The first plot actually gains 1 m² halfway through. Intermediate positions can have fractional lengths.

## 5. Two general proofs and a failed repair

**Fix a side.** Rotate the rectangles so both share a side a > 0. A longer perimeter forces the other side to increase by some x > 0. The two extended edges add 2x to P. The new strip adds ax > 0 to A.

**Keep the proportions.** For similar rectangles the scale factor is k = P₂/P₁ > 1. Thus A₂ = k²A₁ > A₁. The controls illustrate these proofs from 3 × 4 with x from 1 to 4 in whole steps or k from 1.25 to 2 in quarter steps. Neither argument depends on that starting shape or those steps.

**Can a minimum side alone suffice?** For any integer t ≥ 2, take n = t(t + 1) − 1. Change n × n to (n − t) × (n + t + 1). The side sum grows by one, so the fence gains 2 m. The new area is

**n² + n − t(t + 1) = n² − 1.**

At t = 3 this gives 11 × 11 to 8 × 15. The shortest side, t² − 1, can exceed any proposed minimum. The bonus slider stops at t = 12. The formula has no upper limit.

[Wall and proof tests](../verification/wall-proof.test.mjs) verify the selected and full archives, all 101 pull positions, both controls and the family through t = 1,000. The algebra establishes the unbounded results.

## 6. Independent tasks and pupil challenges

**Two cuts.** On a fresh 3 × 5 field, removing the bottom middle patch exposes the top, left and right sides of the gap, giving 18 m. Removing the bottom-left corner exposes the top and right sides, giving 16 m. Each leaves 14 m². The prediction and the marked edges are checked separately.

**Ribbon.** For a positive length a, the gain after multiplication by k > 0 is a(k − 1). Every 0 < k ≤ 1 refutes strict growth. Exactly k > 1 guarantees it. The input accepts positive whole numbers, finite decimals and fractions. [Scoring](../src/end-logic.js) compares the numerator and denominator as integers. For instance, 4 m × 1/12 gives exactly 1/3 m.

**Make a mystery.** A challenge fixes a base, integer bounds and a comparison rule. Both the maker’s supporting rectangle and their exception must have longer perimeters than the base. Any valid exception solves it. For a 6 × 8 base on 4–12 m, 6 × 9 supports both rules. The strict rule admits 4 × 11 and 4 × 12 as exceptions. Only 4 × 11 defeats the weaker rule.

[Task and challenge tests](../verification/end.test.mjs) cover the cuts, fraction inputs, both verdicts and puzzle-code round trips. To rerun the project checks from the repository root with Node.js 22 or newer, run `node --test verification/*.test.mjs`.
