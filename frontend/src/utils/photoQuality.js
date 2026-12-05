// Cheap, on-device photo checks so a farmer finds out about a bad photo BEFORE using mobile data.
// Works on a small grayscale copy (array of 0-255 values). Pure function: testable in Node.

export function analyseGray(gray, w, h) {
  if (!gray || gray.length !== w * h || w < 3 || h < 3) return { brightness: null, sharpness: null, warnings: [] }
  let sum = 0
  for (let i = 0; i < gray.length; i++) sum += gray[i]
  const brightness = sum / gray.length
  // Variance of the Laplacian: low value = few sharp edges = blurry.
  let n = 0, s = 0, s2 = 0
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      const lap = 4 * gray[i] - gray[i - 1] - gray[i + 1] - gray[i - w] - gray[i + w]
      s += lap; s2 += lap * lap; n++
    }
  }
  const mean = s / n
  const sharpness = s2 / n - mean * mean
  const warnings = []
  if (brightness < 45) warnings.push('The photo looks very dark. Move into daylight.')
  else if (brightness > 225) warnings.push('The photo looks washed out by strong light. Shade the leaf with your hand.')
  if (sharpness < 18) warnings.push('The photo may be blurry. Hold the phone steady and get closer to one affected leaf.')
  return { brightness: Math.round(brightness), sharpness: Math.round(sharpness), warnings }
}
