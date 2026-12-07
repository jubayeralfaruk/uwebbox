import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACUITY_LINES,
  SLOAN_LETTERS,
  computeOptotypePixelHeight,
  generateOptotypeRow,
} from './eyechart';

test('computes larger pixel sizes for lower acuity lines and longer distances', () => {
  const line20200 = ACUITY_LINES[0];
  const line2020 = ACUITY_LINES[7];

  const px20200At3m = computeOptotypePixelHeight(line20200, 3);
  const px2020At3m = computeOptotypePixelHeight(line2020, 3);
  const px2020At6m = computeOptotypePixelHeight(line2020, 6);

  assert.ok(px20200At3m > px2020At3m);
  assert.ok(px2020At6m >= px2020At3m);
});

test('generates valid deterministic Sloan, Tumbling E, and Landolt C rows', () => {
  const snellen = generateOptotypeRow(5, 'snellen', 42);
  assert.equal(snellen.length, 5);
  for (const item of snellen) {
    assert.ok((SLOAN_LETTERS as readonly string[]).includes(item.symbol));
    assert.equal(item.rotation, 0);
  }

  const tumbling = generateOptotypeRow(4, 'tumbling-e', 42);
  assert.equal(tumbling.length, 4);
  for (const item of tumbling) {
    assert.equal(item.symbol, 'E');
    assert.ok([0, 90, 180, 270].includes(item.rotation));
  }

  const landolt = generateOptotypeRow(3, 'landolt-c', 7);
  assert.equal(landolt.length, 3);
  for (const item of landolt) {
    assert.equal(item.symbol, 'C');
    assert.ok([0, 90, 180, 270].includes(item.rotation));
  }
});
