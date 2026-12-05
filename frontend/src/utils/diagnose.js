// Offline symptom checker: no network, no AI. Pure functions so they can be tested in plain Node.
import { PARTS, PROBLEMS, SYMPTOMS } from '../data/cropProblems.js'

export const KISAN_CALL_CENTRE = '1800-180-1551'

export function problemsForCrop(cropId) {
  return PROBLEMS.filter((p) => p.crops.includes(cropId) || p.crops.includes('all'))
}

/** Symptoms worth asking about for this crop, grouped by plant part, in a fixed order. */
export function symptomsForCrop(cropId) {
  const ids = new Set(problemsForCrop(cropId).flatMap((p) => p.signs))
  const list = SYMPTOMS.filter((s) => ids.has(s.id))
  return PARTS.map((part) => ({ ...part, items: list.filter((s) => s.part === part.id) })).filter((g) => g.items.length)
}

const confidenceOf = (matched, total, observed) => (matched >= 2 && matched / total >= 0.6 ? 'high' : matched >= 2 || (matched === 1 && total <= 2 && observed === 1) ? 'medium' : 'low')

/**
 * Rank likely problems for the ticked symptoms.
 * score = share of the problem's signs that were ticked, with a small bonus for each matching sign and a
 * small penalty when many ticked signs do not belong to the problem. Needs at least one non-weather symptom.
 */
export function rankProblems(cropId, selected) {
  const picked = new Set(selected)
  const symptomOnly = [...picked].filter((id) => !id.startsWith('x_'))
  if (!symptomOnly.length) return []
  return problemsForCrop(cropId)
    .map((p) => {
      const matchedSigns = p.signs.filter((s) => picked.has(s))
      const hasCore = matchedSigns.some((s) => !s.startsWith('x_'))
      if (!matchedSigns.length || !hasCore) return null
      const share = matchedSigns.length / p.signs.length
      const extra = [...picked].filter((s) => !p.signs.includes(s)).length
      const score = share + 0.08 * matchedSigns.length - 0.04 * extra
      return { problem: p, matched: matchedSigns, score, confidence: confidenceOf(matchedSigns.length, p.signs.length, symptomOnly.length) }
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
}

const SEVERITY_BY_URGENCY = { now: 'severe', week: 'moderate', watch: 'mild' }

/** Convert ranked problems into the same shape the AI photo check returns, so one result screen shows both. */
export function toResult(cropLabel, ranked) {
  if (!ranked.length) {
    return {
      source: 'offline', is_plant_photo: true, photo_quality: 'good', crop_seen: cropLabel, severity: 'none', findings: [],
      summary: 'These signs do not clearly match a known problem for this crop. Tick any other signs you see, or show a plant to your KVK.',
      actions: ['Walk through the field in a zigzag and check 10 plants.', 'Take a clear photo in daylight and try the photo check when you have internet.'],
      avoid: [], follow_up: [], help: `Kisan Call Centre: ${KISAN_CALL_CENTRE}.`,
    }
  }
  const top = ranked[0].problem
  const names = new Map(SYMPTOMS.map((s) => [s.id, s.text]))
  const urgentTop = ranked.some((r) => r.problem.urgency === 'now' && r.confidence !== 'low')
  return {
    source: 'offline', is_plant_photo: true, photo_quality: 'good', crop_seen: cropLabel,
    summary: `${top.name} is the closest match. ${top.why}`,
    severity: SEVERITY_BY_URGENCY[urgentTop ? 'now' : top.urgency] || 'moderate',
    findings: ranked.map((r) => ({
      name: r.problem.name, kind: r.problem.kind, confidence: r.confidence,
      evidence: `You ticked: ${r.matched.map((id) => names.get(id)).join('; ').toLowerCase()}.`,
    })),
    actions: top.actions, avoid: top.avoid,
    follow_up: [],
    help: `If it spreads, take a plant to your Krishi Vigyan Kendra or block agriculture office. Kisan Call Centre: ${KISAN_CALL_CENTRE}.`,
  }
}
