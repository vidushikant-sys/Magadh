// Theme engine: every colour in the app comes from CSS variables, so switching accent/mode never needs a reload.
// Tailwind's forest-* (primary) and saffron-* (secondary) scales are generated here from a hue.

export const ACCENTS = {
  hari:    { label: 'Hari (Green)',      p: [135, 48], s: [26, 90] },
  kesar:   { label: 'Kesar (Saffron)',   p: [22, 86],  s: [140, 45] },
  sindoor: { label: 'Sindoor (Red)',     p: [356, 68], s: [42, 92] },
  neel:    { label: 'Neel (Indigo)',     p: [224, 60], s: [30, 90] },
  gulabi:  { label: 'Gulabi (Pink)',     p: [328, 58], s: [48, 92] },
  jamuni:  { label: 'Jamuni (Purple)',   p: [270, 46], s: [38, 90] },
  firoza:  { label: 'Firoza (Teal)',     p: [178, 62], s: [28, 90] },
  haldi:   { label: 'Haldi (Turmeric)',  p: [40, 90],  s: [352, 66] },
}
export const DEFAULT_THEME = { theme: 'light', accent: 'hari', art: true }

function hsl(h, s, l) {
  s /= 100; l /= 100
  const k = (n) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255)).join(' ')
}

const F_LIGHT = { 50: [95, .55], 100: [88, .6], 200: [77, .6], 500: [34, 1], 600: [28, 1], 700: [22, 1], 800: [16, 1], 900: [11, 1] }
const F_DARK = { 50: [14, .5], 100: [19, .5], 200: [28, .5], 500: [42, .9], 600: [36, .9], 700: [32, .9], 800: [12, .8], 900: [8, .8] }
const S_LIGHT = { 50: [95, .8], 100: [86, .85], 400: [60, 1], 500: [52, 1], 600: [44, 1] }
const S_DARK = { 50: [15, .6], 100: [22, .6], 400: [62, .95], 500: [55, .95], 600: [48, .95] }

export function resolveDark(theme) {
  return theme === 'dark' || (theme === 'system' && window.matchMedia?.('(prefers-color-scheme: dark)').matches)
}

export function applyTheme({ theme, accent, art }) {
  const root = document.documentElement
  const dark = resolveDark(theme)
  const a = ACCENTS[accent] || ACCENTS.hari
  const set = (k, v) => root.style.setProperty(k, v)
  const [ph, ps] = a.p, [sh, ss] = a.s
  const F = dark ? F_DARK : F_LIGHT, S = dark ? S_DARK : S_LIGHT
  for (const [k, [l, sat]] of Object.entries(F)) set(`--f-${k}`, hsl(ph, ps * sat, l))
  for (const [k, [l, sat]] of Object.entries(S)) set(`--s-${k}`, hsl(sh, ss * sat, l))
  // Text colours that must stay readable: brand text is dark in light mode, light in dark mode.
  set('--brand', hsl(ph, dark ? ps * .55 : ps, dark ? 80 : 22))
  set('--brand-soft', hsl(ph, dark ? ps * .65 : ps, dark ? 68 : 30))
  // Surfaces: warm paper in light mode, softly accent-tinted charcoal (never pure black) in dark mode.
  set('--paper', dark ? hsl(ph, 20, 8) : '251 247 239')
  set('--surface', dark ? hsl(ph, 16, 12.5) : '255 255 255')
  set('--ink', dark ? '236 240 237' : '28 36 42')
  set('--muted', dark ? '176 188 182' : '71 85 105')
  set('--faint', dark ? '138 151 145' : '100 116 139')
  set('--line', dark ? hsl(ph, 14, 22) : hsl(ph, ps * .5, 88))
  root.classList.toggle('dark', dark)
  root.style.colorScheme = dark ? 'dark' : 'light'
  root.dataset.art = art === false ? 'off' : 'on'
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', dark ? '#14181a' : '#fbf7ef')
}
