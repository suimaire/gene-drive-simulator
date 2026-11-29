import { describe, expect, it } from 'vitest';
import { PARENT_D_FREQUENCY, priceGeneration } from '../src/model/price';

describe('One-generation Price decomposition', () => {
  it.each([
    // w, t, selection, transmission, offspring D (unrounded frequencies)
    [0.5, 0.50, -1 / 12, 0,       1 / 6],
    [0.5, 0.70, -1 / 12, 1 / 15,  7 / 30],
    [0.5, 0.75, -1 / 12, 1 / 12,  1 / 4],
    [0.5, 0.90, -1 / 12, 2 / 15,  3 / 10],
    [1,   0.50, 0,       0,       1 / 4],
    [1,   1.00, 0,       1 / 4,   1 / 2],
    [0,   1.00, -1 / 4,  0,       0],
  ])('matches reference w=%s, t=%s', (w, t, selection, transmission, offspring) => {
    const result = priceGeneration(w, t);
    expect(result.selection).toBeCloseTo(selection, 14);
    expect(result.transmissionEffect).toBeCloseTo(transmission, 14);
    expect(result.offspring).toBeCloseTo(offspring, 14);
    expect(result.change).toBeCloseTo(offspring - PARENT_D_FREQUENCY, 14);
  });

  it('agrees with independent contribution counts at all 5,151 slider positions', () => {
    let checked = 0;
    for (let wi = 0; wi <= 100; wi++) {
      for (let ti = 50; ti <= 100; ti++) {
        const w = wi / 100;
        const t = ti / 100;
        const result = priceGeneration(w, t);
        // Integer weights avoid sharing rounding or calculation steps with the model.
        const total = 50 * 100 * 100 + 50 * wi * 100;
        const mendelianD = 50 * wi * 50 / total;
        const directD = 50 * wi * ti / total;
        const label = `w=${w}, t=${t}`;
        expect(Object.values(result).every(Number.isFinite), label).toBe(true);
        expect(result.offspring, label).toBeGreaterThanOrEqual(0);
        expect(result.offspring, label).toBeLessThanOrEqual(1);
        expect(result.selection + result.transmissionEffect, label).toBeCloseTo(result.change, 14);
        expect(result.afterSelection, label).toBeCloseTo(mendelianD, 14);
        expect(result.selection, label).toBeCloseTo(mendelianD - PARENT_D_FREQUENCY, 14);
        expect(result.transmissionEffect, label).toBeCloseTo(directD - mendelianD, 14);
        expect(result.offspring, label).toBeCloseTo(directD, 14);
        expect(result.change, label).toBeCloseTo(directD - PARENT_D_FREQUENCY, 14);
        checked++;
      }
    }
    expect(checked).toBe(5151);
  });
});
