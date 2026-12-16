const test = require('node:test'), assert = require('node:assert');
const { server } = require('../server/server');
let base;
test.before(() => new Promise(r => server.listen(0, () => { base = 'http://localhost:' + server.address().port; r(); })));
test.after(() => { server.closeAllConnections(); server.close(); });
const post = body => fetch(base + '/api/submit', { method: 'POST', body: JSON.stringify(body) });

test('config exposes no bands or scores', async () => {
  const t = await (await fetch(base + '/api/config')).text();
  assert.ok(!/Critical|Optimised|pct/.test(t));
});
test('incomplete submission is rejected', async () => { assert.equal((await post({ responses: Array(49).fill(3) })).status, 400); });
test('results cannot be reached without a completed submission', async () => {
  assert.equal((await fetch(base + '/api/results/' + 'a'.repeat(32))).status, 404);
});
test('complete submission releases results', async () => {
  const { id } = await (await post({ responses: Array(50).fill(4) })).json();
  const r = await (await fetch(base + '/api/results/' + id)).json();
  assert.equal(r.dimensions.length, 10); assert.equal(r.dimensions[0].pct, 75);
});
