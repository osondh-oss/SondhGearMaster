import { SimpleGearItem, CalculationResultRow } from '../types';

interface PairRatio {
  ratio: number;
  gearA: number;
  gearB: number;
}

export function calculateGearCombinations(
  targetRatio: number,
  availableGears: SimpleGearItem[],
  maxResults = 50
): CalculationResultRow[] {
  if (!Number.isFinite(targetRatio) || targetRatio <= 0 || availableGears.length === 0) {
    return [];
  }

  // Stock counts map
  const gearStock = new Map<number, number>();
  availableGears.forEach((g) => {
    if (g.teeth > 0 && g.quantity > 0) {
      gearStock.set(g.teeth, g.quantity);
    }
  });

  const teethList = Array.from(gearStock.keys()).sort((a, b) => a - b);
  if (teethList.length < 2) return [];

  // Step 1: Precompute pair ratios P1 = A / B
  const pairs: PairRatio[] = [];
  for (let i = 0; i < teethList.length; i++) {
    const gA = teethList[i];
    for (let j = 0; j < teethList.length; j++) {
      const gB = teethList[j];
      if (gA === gB && (gearStock.get(gA) || 0) < 2) continue;
      pairs.push({ ratio: gA / gB, gearA: gA, gearB: gB });
    }
  }

  // Sort pairs by ratio for binary search lookup
  pairs.sort((a, b) => a.ratio - b.ratio);

  const rawResults: { gearA: number; gearB: number; gearC: number; gearD: number; calc: number; err: number }[] = [];
  const seenSignatures = new Set<string>();

  // Step 2: Binary search for complementary pair C/D such that (A/B) * (C/D) ≈ targetRatio
  for (let cIdx = 0; cIdx < teethList.length; cIdx++) {
    const gC = teethList[cIdx];
    for (let dIdx = 0; dIdx < teethList.length; dIdx++) {
      const gD = teethList[dIdx];

      const targetPairRatio = (targetRatio * gD) / gC;

      let low = 0;
      let high = pairs.length - 1;

      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        const p = pairs[mid];

        const windowIndices = [mid - 2, mid - 1, mid, mid + 1, mid + 2];
        for (const idx of windowIndices) {
          if (idx >= 0 && idx < pairs.length) {
            const pairAB = pairs[idx];
            const gA = pairAB.gearA;
            const gB = pairAB.gearB;

            // Zero-allocation stock count validation for 4 gears (A, B, C, D)
            const countA = 1 + (gB === gA ? 1 : 0) + (gC === gA ? 1 : 0) + (gD === gA ? 1 : 0);
            if (countA > (gearStock.get(gA) || 0)) continue;

            if (gB !== gA) {
              const countB = 1 + (gC === gB ? 1 : 0) + (gD === gB ? 1 : 0);
              if (countB > (gearStock.get(gB) || 0)) continue;
            }

            if (gC !== gA && gC !== gB) {
              const countC = 1 + (gD === gC ? 1 : 0);
              if (countC > (gearStock.get(gC) || 0)) continue;
            }

            if (gD !== gA && gD !== gB && gD !== gC) {
              if (1 > (gearStock.get(gD) || 0)) continue;
            }

            const calcVal = (gA / gB) * (gC / gD);
            const errPct = (Math.abs(calcVal - targetRatio) / targetRatio) * 100;

            if (errPct <= 1.0) {
              // Avoid duplicate permutations
              const sig = `${gA}:${gB}:${gC}:${gD}`;
              if (!seenSignatures.has(sig)) {
                seenSignatures.add(sig);
                rawResults.push({
                  gearA: gA,
                  gearB: gB,
                  gearC: gC,
                  gearD: gD,
                  calc: calcVal,
                  err: errPct,
                });
              }
            }
          }
        }

        if (p.ratio < targetPairRatio) {
          low = mid + 1;
        } else {
          high = mid - 1;
        }
      }
    }
  }

  // Sort by error percentage ascending
  rawResults.sort((a, b) => a.err - b.err);

  return rawResults.slice(0, maxResults).map((r, index) => ({
    rank: index + 1,
    gearA: r.gearA,
    gearB: r.gearB,
    gearC: r.gearC,
    gearD: r.gearD,
    calculatedValue: r.calc,
    errorPercentage: r.err,
  }));
}
