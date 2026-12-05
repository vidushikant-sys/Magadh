import test from 'node:test'
import assert from 'node:assert/strict'
import { analyseGray } from '../src/utils/photoQuality.js'

const make = (w, h, fn) => Float32Array.from({ length: w * h }, (_, i) => fn(i % w, Math.floor(i / w)))

test('flat dark image -> dark and blurry warnings', () => {
  const r = analyseGray(make(64, 64, () => 20), 64, 64)
  assert.ok(r.warnings.some((x) => /dark/i.test(x)))
  assert.ok(r.warnings.some((x) => /blurry/i.test(x)))
})

test('sharp checkerboard of normal brightness -> no warnings', () => {
  const r = analyseGray(make(64, 64, (x, y) => ((x + y) % 2 ? 200 : 60)), 64, 64)
  assert.deepEqual(r.warnings, [])
})

test('invalid input is handled', () => {
  assert.deepEqual(analyseGray(null, 10, 10).warnings, [])
})
