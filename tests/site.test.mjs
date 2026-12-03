import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { buildAmazonUrl } from '../src/lib/affiliate.mjs';
import { evaluateWalkingPad, rankWalkingPads } from '../src/lib/matcher.mjs';

const catalog = JSON.parse(await fs.readFile(new URL('../data/catalog.json', import.meta.url), 'utf8'));

test('catalog entries have verified positive numeric specs and no hardcoded affiliate tags', () => {
  assert.ok(catalog.length >= 4);
  for (const unit of catalog) {
    assert.ok(unit.weightCapacityLbs >= 200);
    assert.ok(unit.deckHeightIn > 3 && unit.deckHeightIn <= 6);
    assert.ok(!unit.searchQuery.includes('tag='));
  }
});

test('matcher flags weight limit violation on 220 lb WalkingPad P1 for 240 lb user', () => {
  const p1 = catalog.find((u) => u.id === 'kingsmith-walkingpad-p1');
  const res = evaluateWalkingPad(p1, { userWeightLbs: 240, userHeightIn: 70, deskLegGapIn: 30, underFurnitureIn: 6 });
  assert.equal(res.fits, false);
  assert.ok(res.warnings.some((w) => w.includes('220 lb')));
});

test('matcher ranks DeerRun top when furniture clearance is 4.2 inches', () => {
  const ranked = rankWalkingPads(catalog, { userWeightLbs: 180, userHeightIn: 67, deskLegGapIn: 26, underFurnitureIn: 4.2 });
  assert.equal(ranked[0].unit.id, 'deerrun-q1-urban-mini');
  assert.equal(ranked[0].eval.fits, true);
});

test('buildAmazonUrl injects tag only when valid', () => {
  assert.equal(
    buildAmazonUrl('Sperax Walking Pad', 'demo-20'),
    'https://www.amazon.com/s?k=Sperax+Walking+Pad&tag=demo-20'
  );
  assert.equal(buildAmazonUrl('Sperax Walking Pad', ''), 'https://www.amazon.com/s?k=Sperax+Walking+Pad');
});
