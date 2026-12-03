/**
 * Evaluates under-desk walking pads against real user ergonomics and apartment clearances.
 */
export function evaluateWalkingPad(unit, input) {
  const userWeight = Number(input.userWeightLbs) || 170;
  const userHeightIn = Number(input.userHeightIn) || 68;
  const deskLegGapIn = Number(input.deskLegGapIn) || 26;
  const underFurnitureIn = Number(input.underFurnitureIn) || 5.5;
  const wantIncline = Boolean(input.wantIncline);
  const wantFoldable = Boolean(input.wantFoldable);

  const recommendedBeltLenIn = userHeightIn >= 72 ? 42 : userHeightIn >= 68 ? 40 : 38;
  const weightHeadroomLbs = unit.weightCapacityLbs - userWeight;
  const widthClearanceIn = +(deskLegGapIn - unit.unfoldedWidthIn).toFixed(1);
  const heightClearanceIn = +(underFurnitureIn - unit.deckHeightIn).toFixed(1);

  const warnings = [];
  let score = 100;

  if (weightHeadroomLbs < 0) {
    warnings.push(`Exceeds ${unit.weightCapacityLbs} lb max rating by ${Math.abs(weightHeadroomLbs)} lbs.`);
    score -= 60;
  } else if (weightHeadroomLbs < 30) {
    warnings.push(`Tight weight margin (+${weightHeadroomLbs} lbs headroom); heavier 2.5 HP decks last longer.`);
    score -= 15;
  }

  if (widthClearanceIn < 1.0) {
    warnings.push(`Outer width (${unit.unfoldedWidthIn}") leaves only ${widthClearanceIn}" inside your ${deskLegGapIn}" desk leg gap.`);
    score -= 35;
  }

  if (heightClearanceIn < 0) {
    warnings.push(`Deck height (${unit.deckHeightIn}") will not slide under your ${underFurnitureIn}" furniture clearance.`);
    score -= 25;
  }

  if (unit.beltLengthIn < recommendedBeltLenIn) {
    warnings.push(`Belt length (${unit.beltLengthIn}") is shorter than the ${recommendedBeltLenIn}" stride target for a ${Math.floor(userHeightIn / 12)}'${userHeightIn % 12}" walker.`);
    score -= 12;
  }

  if (wantIncline && !unit.inclineAvailable) {
    warnings.push('No built-in incline option on this model.');
    score -= 18;
  }

  if (wantFoldable && !unit.foldsInHalf) {
    warnings.push('Flat slab storage only (does not fold 180° in half).');
    score -= 18;
  }

  const fits = weightHeadroomLbs >= 0 && widthClearanceIn >= 1.0 && heightClearanceIn >= 0;

  return {
    id: unit.id,
    fits,
    score: Math.max(0, score),
    weightHeadroomLbs,
    widthClearanceIn,
    heightClearanceIn,
    recommendedBeltLenIn,
    warnings,
  };
}

export function rankWalkingPads(catalog, input) {
  return catalog
    .map((unit) => ({ unit, eval: evaluateWalkingPad(unit, input) }))
    .sort((a, b) => Number(b.eval.fits) - Number(a.eval.fits) || b.eval.score - a.eval.score);
}
