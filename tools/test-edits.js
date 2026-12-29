const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const Q = require('../public/lib/quotation.js'), { sync } = require('../public/lib/state-sync.js');
const seed = JSON.parse(fs.readFileSync(path.join(__dirname, '../public/data/seed.js'), 'utf8').replace(/^window\.SEED=/, '').trim().replace(/;$/, ''));
// Re-pricing unedited vendors must reproduce every published amount and scope text.
for (const v of seed.vendors) { const c = Q.reprice(structuredClone(v), true); for (const k of ['price', 'gross', 'totalEx', 'anim15', 'deliverables']) assert.equal(c[k], v[k], v.name + ' ' + k); }
// A custom quotation survives a new release; untouched fields and vendors follow the release.
const mine = sync(structuredClone(seed), seed).state, gw = mine.vendors.find(v => v.name.startsWith('Green Wood'));
gw.items[0].unit = 2000; Q.reprice(gw); assert.equal(gw.price, 17135); assert.equal(gw.gross, 17135);
gw.edits = { items: true, price: true, gross: true, totalEx: true }; gw.priceReason = 'custom'; gw.reasons = { c0: 'why' };
const next = structuredClone(seed); for (const v of next.vendors) { v.price += 1; v.timeline = 'New'; }
const out = sync(mine, next).state, g2 = out.vendors.find(v => v.id === gw.id), hn = out.vendors.find(v => v.name === 'Hansinok');
assert.equal(g2.price, 17135); assert.equal(g2.items[0].unit, 2000); assert.equal(g2.timeline, 'New'); assert.equal(g2.priceReason, 'custom'); assert.equal(g2.reasons.c0, 'why');
assert.equal(hn.price, next.vendors.find(v => v.name === 'Hansinok').price);
console.log('PASS: re-pricing matches all published quotations; custom prices and reasons survive a new release.');
