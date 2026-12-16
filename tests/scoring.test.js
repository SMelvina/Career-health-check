const test = require('node:test'), assert = require('node:assert');
const bank = require('../data/questionBank.json');
const { classify, scoreDimension, validate, scoreAssessment } = require('../server/scoring');

test('averages valid responses on a rescaled 0-100 basis', () => {
  assert.equal(scoreDimension([5,5,5,5,5,5], bank).pct, 100);
  assert.equal(scoreDimension([1,1,1,1,1,1], bank).pct, 0);
  assert.equal(scoreDimension([3,3,3,3,3,3], bank).pct, 50);
});
test('N/A is excluded, never scored as zero', () => {
  const s = scoreDimension([5,5,5,5,'NA','NA'], bank);
  assert.equal(s.pct, 100); assert.equal(s.validCount, 4);
});
test('fewer than 4 valid answers leaves a dimension unscored', () => {
  const s = scoreDimension([5,5,5,'NA','NA','NA'], bank);
  assert.equal(s.scored, false); assert.equal(s.band, null);
});
test('band boundaries use unrounded percentages', () => {
  const n = p => classify(p, bank.bands).name;
  assert.equal(n(0), 'Critical'); assert.equal(n(39.99), 'Critical'); assert.equal(n(40), 'Vulnerable');
  assert.equal(n(59.99), 'Vulnerable'); assert.equal(n(60), 'Developing'); assert.equal(n(74.99), 'Developing');
  assert.equal(n(75), 'Healthy'); assert.equal(n(89.99), 'Healthy'); assert.equal(n(90), 'Optimised'); assert.equal(n(100), 'Optimised');
});
test('validation rejects incomplete or invalid responses', () => {
  const ok = Array(50).fill(3);
  assert.equal(validate(ok, bank), null);
  assert.ok(validate(ok.slice(1), bank)); assert.ok(validate(ok.map((v, k) => k ? v : 0), bank));
  assert.ok(validate(ok.map((v, k) => k ? v : 6), bank)); assert.ok(validate(ok.map((v, k) => k ? v : null), bank));
  assert.equal(validate(ok.map((v, k) => k ? v : 'NA'), bank), null);
});
test('each dimension is scored independently and no overall score exists', () => {
  const r = Array(50).fill(5).fill(1, 0, 5);
  const out = scoreAssessment(r, bank);
  assert.equal(out.dimensions.length, 10); assert.equal(out.dimensions[0].pct, 0); assert.equal(out.dimensions[1].pct, 100);
  assert.equal(out.priority[0], 'skills');
  assert.ok(!JSON.stringify(out).toLowerCase().includes('overall'));
});
