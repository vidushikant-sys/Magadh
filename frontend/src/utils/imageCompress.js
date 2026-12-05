// Shrink a camera photo (often 3-8 MB) to roughly 80-250 KB before it ever touches the network.
// This is what makes the photo check usable on a weak rural connection.
import { analyseGray } from './photoQuality.js'

const MAX_SIDE = 1024
const TARGET_BYTES = 280 * 1024

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => { URL.revokeObjectURL(url); resolve(img) }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('This file could not be opened as a photo.')) }
    img.src = url
  })
}

async function decode(file) {
  // createImageBitmap applies the camera's rotation correctly on modern phones; fall back for older browsers.
  if (typeof createImageBitmap === 'function') {
    try { return await createImageBitmap(file, { imageOrientation: 'from-image' }) } catch { /* fall through */ }
  }
  return loadImage(file)
}

const toBlob = (canvas, quality) => new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
const blobToDataUrl = (blob) => new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = () => reject(r.error); r.readAsDataURL(blob) })

export async function compressImage(file) {
  if (!file || !file.type.startsWith('image/')) throw new Error('Please choose a photo.')
  const src = await decode(file)
  const sw = src.width || src.naturalWidth, sh = src.height || src.naturalHeight
  const scale = Math.min(1, MAX_SIDE / Math.max(sw, sh))
  const w = Math.max(1, Math.round(sw * scale)), h = Math.max(1, Math.round(sh * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(src, 0, 0, w, h)
  if (src.close) src.close()

  // quality hints from a 128px grayscale copy
  const tw = 128, th = Math.max(8, Math.round((128 * h) / w))
  const small = document.createElement('canvas'); small.width = tw; small.height = th
  const sctx = small.getContext('2d', { willReadFrequently: true }); sctx.drawImage(canvas, 0, 0, tw, th)
  const px = sctx.getImageData(0, 0, tw, th).data
  const gray = new Float32Array(tw * th)
  for (let i = 0; i < gray.length; i++) gray[i] = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]
  const quality = analyseGray(gray, tw, th)

  let q = 0.74, blob = await toBlob(canvas, q)
  while (blob && blob.size > TARGET_BYTES && q > 0.45) { q -= 0.1; blob = await toBlob(canvas, q) }
  if (!blob) throw new Error('This browser could not shrink the photo.')
  const dataUrl = await blobToDataUrl(blob)
  return { base64: dataUrl.split(',')[1], mime: 'image/jpeg', dataUrl, width: w, height: h, bytesBefore: file.size, bytesAfter: blob.size, warnings: quality.warnings }
}

export const kb = (bytes) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`)
