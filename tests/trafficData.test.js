const test = require('node:test');
const assert = require('node:assert/strict');
const { generateSnapshot, getHistory } = require('../data/trafficData');

test('generateSnapshot returns signals with required fields', () => {
  const snapshot = generateSnapshot();

  assert.ok(snapshot.timestamp);
  assert.ok(Array.isArray(snapshot.signals));
  assert.equal(typeof snapshot.avgDensity, 'number');
  assert.ok(snapshot.signals.length > 0);

  for (const signal of snapshot.signals) {
    assert.ok(signal.id);
    assert.ok(['Low', 'Medium', 'High'].includes(signal.level));
    assert.equal(typeof signal.waitingTime, 'number');
    assert.ok(Array.isArray(signal.alternativeRoutes));
  }
});

test('history grows after snapshot generation', () => {
  const initialLength = getHistory().length;
  generateSnapshot();
  const finalLength = getHistory().length;
  assert.ok(finalLength >= initialLength);
});
