// One generation, with 50 W/W and 50 D/W parents. Each parent supplies two allele copies.
export const PARENT_D_FREQUENCY = 0.25;

export function priceGeneration(fitness: number, transmission: number) {
  if (!Number.isFinite(fitness) || fitness < 0 || fitness > 1 ||
      !Number.isFinite(transmission) || transmission < 0.5 || transmission > 1) {
    throw new RangeError('Expected 0 ≤ w ≤ 1 and 0.5 ≤ t ≤ 1');
  }
  const meanFitness = (1 + fitness) / 2;
  // E[wz] − E[w] E[z], with parental z = 0 for W/W and z = 1/2 for D/W.
  const covariance = fitness / 4 - meanFitness * PARENT_D_FREQUENCY;
  const selection = covariance / meanFitness;
  const transmissionEffect = (0.5 * fitness * (transmission - 0.5)) / meanFitness;
  const afterSelection = PARENT_D_FREQUENCY + selection;
  const change = selection + transmissionEffect;
  const offspring = PARENT_D_FREQUENCY + change;
  return { meanFitness, covariance, selection, transmissionEffect, afterSelection, change, offspring };
}
