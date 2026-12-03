import { buildAmazonUrl } from './lib/affiliate.mjs';
import { rankWalkingPads } from './lib/matcher.mjs';

let affiliateTag = '';
try {
  const cfg = await import('./runtime-config.js');
  affiliateTag = cfg.AMAZON_AFFILIATE_TAG || '';
} catch {
  affiliateTag = '';
}

const catalog = await fetch('./data/catalog.json').then((r) => r.json());

const els = {
  weight: document.getElementById('userWeight'),
  height: document.getElementById('userHeight'),
  deskGap: document.getElementById('deskGap'),
  clearance: document.getElementById('furnitureClearance'),
  incline: document.getElementById('wantIncline'),
  foldable: document.getElementById('wantFoldable'),
  results: document.getElementById('results'),
  tableBody: document.getElementById('specTableBody'),
};

function renderTable() {
  els.tableBody.innerHTML = catalog
    .map(
      (u) => `<tr>
        <td><strong>${u.name}</strong></td>
        <td>${u.weightCapacityLbs} lbs</td>
        <td>${u.motorHp} HP</td>
        <td>${u.beltLengthIn}" × ${u.beltWidthIn}"</td>
        <td>${u.deckHeightIn}"</td>
        <td>${u.foldedLengthIn}" L × ${u.unfoldedWidthIn}" W ${u.foldsInHalf ? '(180° fold)' : '(flat)'}</td>
        <td>${u.maxSpeedMph} mph</td>
      </tr>`
    )
    .join('');
}

function renderResults() {
  const input = {
    userWeightLbs: Number(els.weight.value),
    userHeightIn: Number(els.height.value),
    deskLegGapIn: Number(els.deskGap.value),
    underFurnitureIn: Number(els.clearance.value),
    wantIncline: els.incline.checked,
    wantFoldable: els.foldable.checked,
  };

  const ranked = rankWalkingPads(catalog, input);
  els.results.innerHTML = ranked
    .map(({ unit, eval: ev }) => {
      const url = buildAmazonUrl(unit.searchQuery, affiliateTag);
      const statusBadge = ev.fits
        ? `<span class="badge ok">Fits Setup · Score ${ev.score}/100</span>`
        : `<span class="badge warn">Check Warnings · Score ${ev.score}/100</span>`;
      const warnHtml = ev.warnings.length
        ? `<ul class="warn-list">${ev.warnings.map((w) => `<li>${w}</li>`).join('')}</ul>`
        : '';
      return `<article class="product-card">
        <div class="badges"><span class="badge">${unit.badge}</span>${statusBadge}</div>
        <h3>${unit.name}</h3>
        <div class="specs">
          <span><strong>Capacity:</strong> ${unit.weightCapacityLbs} lbs</span>
          <span><strong>Motor:</strong> ${unit.motorHp} HP</span>
          <span><strong>Belt:</strong> ${unit.beltLengthIn}" × ${unit.beltWidthIn}"</span>
          <span><strong>Deck Height:</strong> ${unit.deckHeightIn}"</span>
          <span><strong>Width:</strong> ${unit.unfoldedWidthIn}"</span>
          <span><strong>Weight:</strong> ${unit.itemWeightLbs} lbs</span>
        </div>
        <p style="margin:0;font-size:0.9rem">${unit.bestFor}</p>
        ${warnHtml}
        <div class="pros-cons">
          <strong>Pros:</strong>
          <ul>${unit.pros.map((p) => `<li>${p}</li>`).join('')}</ul>
          <strong>Cons:</strong>
          <ul>${unit.cons.map((c) => `<li>${c}</li>`).join('')}</ul>
        </div>
        <a class="cta" href="${url}" target="_blank" rel="nofollow sponsored noopener">Check Price on Amazon</a>
      </article>`;
    })
    .join('');
}

renderTable();
renderResults();
Object.values(els)
  .filter((el) => el && (el.tagName === 'INPUT' || el.tagName === 'SELECT'))
  .forEach((el) => el.addEventListener('input', renderResults));
