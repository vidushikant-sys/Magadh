// Run with:  node --test tests/diagnose.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { CROPS, PROBLEMS, SYMPTOMS } from '../src/data/cropProblems.js'
import { rankProblems, symptomsForCrop, toResult } from '../src/utils/diagnose.js'

test('every problem sign exists in the symptom list and every crop is valid', () => {
  const ids = new Set(SYMPTOMS.map((s) => s.id))
  const crops = new Set([...CROPS.map((c) => c.id), 'all'])
  for (const p of PROBLEMS) {
    for (const s of p.signs) assert.ok(ids.has(s), `${p.id}: unknown sign ${s}`)
    for (const c of p.crops) assert.ok(crops.has(c), `${p.id}: unknown crop ${c}`)
    assert.ok(p.actions.length >= 2, `${p.id}: needs actions`)
  }
})

test('knowledge base never contains doses or chemical-style numbers', () => {
  const dose = /\b\d+(\.\d+)?\s*(ml|g|gm|kg|l|ltr|litre|ppm|cc)\b/i
  for (const p of PROBLEMS) for (const line of [p.why, ...p.actions, ...p.avoid]) assert.ok(!dose.test(line), `${p.id}: dose-like text "${line}"`)
})

test('every crop has at least one symptom to ask about', () => {
  for (const c of CROPS) assert.ok(symptomsForCrop(c.id).length > 0, c.id)
})

test('paddy: diamond spots + broken neck -> blast first', () => {
  const r = rankProblems('paddy', ['l_spindle', 'p_neck', 'x_humid'])
  assert.equal(r[0].problem.id, 'paddy-blast')
  assert.equal(r[0].confidence, 'high')
})

test('paddy: deadheart + white panicle -> stem borer', () => {
  assert.equal(rankProblems('paddy', ['s_deadheart', 'p_whitehead'])[0].problem.id, 'paddy-stem-borer')
})

test('maize: ragged holes + frass -> fall armyworm', () => {
  assert.equal(rankProblems('maize', ['l_ragged', 'l_frass'])[0].problem.id, 'maize-faw')
})

test('potato: dark water-soaked + foggy -> late blight, flagged severe', () => {
  const r = rankProblems('potato', ['l_water_dark', 'x_foggy', 'x_humid'])
  assert.equal(r[0].problem.id, 'potato-late-blight')
  assert.equal(toResult('Potato', r).severity, 'severe')
})

test('weather alone never produces a diagnosis', () => {
  assert.deepEqual(rankProblems('wheat', ['x_foggy', 'x_humid']), [])
})

test('problems of other crops are never suggested', () => {
  const ids = rankProblems('wheat', ['l_spindle', 'p_neck']).map((r) => r.problem.id)
  assert.ok(!ids.includes('paddy-blast'))
})

test('unknown crop falls back to general problems only', () => {
  const r = rankProblems('other', ['l_pale_all'])
  assert.equal(r[0].problem.id, 'nitrogen-low')
})

test('empty result is honest and still gives a next step', () => {
  const res = toResult('Wheat', [])
  assert.equal(res.findings.length, 0)
  assert.ok(res.actions.length >= 1)
})
