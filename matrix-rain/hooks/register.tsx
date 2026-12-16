import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// ---------------------------------------------------------------------------
// Look: green phosphor on near-black, dark mode only.
// ---------------------------------------------------------------------------

const { theme, problems } = makeColors({
  label: 'Matrix rain',
  only: 'dark',
  roles: {
    accent: '#00e65c',
    danger: '#ff4f5e',
    success: '#a6f04a',
    warning: '#e6c84a',
    pro: '#3fd6c2',
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#020805',
        'surface-1': '#06110a',
        'surface-2': '#09160d',
        'surface-3': '#0d1c12',
        'text-primary': '#c9ffd8',
        'text-secondary': '#8fe0a6',
        'text-muted': '#63b37c',
      },
    },
  },
})

const SCENE = 'digital-rain'

const BASE: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: SCENE, glass: { blur: 3, tint: '#010604', opacity: 0.55 } },
}

const LOOK: ThemeSetArgs = {
  ...BASE,
  style: {
    Text: { fontFamily: ['code'], letterSpacing: 0.2 },
    Heading: { fontFamily: ['code'], color: '#7dffa4' },
    UserMessage: {
      backgroundColor: '#03140af2',
      borderColor: '#1c9a4a',
      borderWidth: 1,
      radius: 2,
      padding: 12,
      shadow: { x: 0, y: 0, blur: 12, color: '#00ff6626' },
    },
    AssistantMessage: {
      backgroundColor: '#020a05eb',
      borderColor: '#0f3a1d',
      borderWidth: 1,
      radius: 2,
      padding: 14,
    },
    ToolUse: {
      color: '#7dd89a',
      fontFamily: ['code'],
      backgroundColor: '#020a05eb',
      radius: 2,
      paddingX: 8,
    },
  },
}

// ---------------------------------------------------------------------------
// Scene: three depth layers of falling glyph columns.
//
// Kept light so the app never holds it still: each column's glyphs are one
// static <text> used as a mask, and the only thing that moves is one
// gradient bar per column sliding down behind that mask, a row at a time.
// The glyphs stay put; each lights up as the bar's head reaches it, then
// fades as the tail passes. About 100 animated elements at full density.
// ---------------------------------------------------------------------------

// Wide canvas so a widescreen monitor crops a little height instead of
// scaling the whole scene up. 16:9 screens crop the sides.
const W = 2400
const H = 1000
// Half-width katakana, digits and a few symbols, none special in XML.
const GLYPHS =
  'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789Z:.=*+-|'

type Layer = {
  key: string
  size: number // font size
  rowH: number // vertical spacing between glyphs
  cols: number // columns at full density
  step: number // seconds for the head to move one row
  trail: number // glyphs in the fading tail
  color: string // settled glyph color
  head: string // freshly lit glyph color
  dim: number // overall opacity of the layer
}

// Far layers are small, dim and slow; near ones bigger, brighter and faster.
const LAYERS: Layer[] = [
  { key: 'f', size: 10, rowH: 13, cols: 58, step: 0.12, trail: 16, color: '#0d7a32', head: '#8dffae', dim: 0.5 },
  { key: 'm', size: 15, rowH: 19, cols: 34, step: 0.09, trail: 18, color: '#15a847', head: '#d0ffdc', dim: 0.78 },
  { key: 'n', size: 22, rowH: 27, cols: 15, step: 0.07, trail: 13, color: '#22e063', head: '#f2fff5', dim: 1 },
]

// Deterministic randomness so columns stay put as density changes.
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rowsOf = (L: Layer) => Math.ceil(H / L.rowH) + 1
const trailOf = (L: Layer) => L.trail * L.rowH
// Distance the bar travels per cycle: across the screen plus a pause.
const travelOf = (L: Layer) => {
  const rows = Math.ceil(((H + trailOf(L)) * 1.6) / L.rowH)
  return { rows, px: rows * L.rowH, period: rows * L.step }
}

type Column = { layer: Layer; rank: number; svg: string }

function buildColumns(): Column[] {
  const rand = rng(1999)
  const out: Column[] = []
  let id = 0
  for (const L of LAYERS) {
    const rows = rowsOf(L)
    const slot = W / L.cols
    const xs = Array(rows).fill('0').join(' ')
    const ys = Array.from({ length: rows }, (_, r) => r * L.rowH + L.size).join(' ')
    const { period } = travelOf(L)
    const T = trailOf(L)
    for (let c = 0; c < L.cols; c++) {
      const x = Math.round(slot * c + slot / 2 + (rand() - 0.5) * slot * 0.6)
      let chars = ''
      for (let r = 0; r < rows; r++) chars += GLYPHS[Math.floor(rand() * GLYPHS.length)]
      const glow = (0.7 + rand() * 0.3).toFixed(2)
      const delay = (-rand() * period).toFixed(2)
      // Where the bar rests when motion is off: somewhere on screen.
      const rest = Math.round(T + rand() * (H - T * 0.5))
      const m = `m${id++}`
      out.push({
        layer: L,
        rank: rand(),
        svg:
          `<mask id="${m}" maskUnits="userSpaceOnUse" x="${x - L.size * 2}" y="0" width="${L.size * 4}" height="${H}"><text font-size="${L.size}" transform="translate(${x} 0)" x="${xs}" y="${ys}">${chars}</text></mask>` +
          `<g class="${L.key}" mask="url(#${m})" opacity="${glow}">` +
          `<rect x="${x - L.size}" y="${-T}" width="${L.size * 2}" shape-rendering="crispEdges" height="${T}" style="transform:translateY(${rest}px);animation-delay:${delay}s"/></g>`,
      })
    }
  }
  // Lowest rank appears first as density grows.
  return out.sort((a, b) => a.rank - b.rank)
}

function buildStyle(): string {
  const rules: string[] = [
    'mask text{fill:#fff;text-anchor:middle;font-family:"MS Gothic","Osaka-Mono","Menlo","Consolas",monospace}',
  ]
  for (const L of LAYERS) {
    const { rows, px, period } = travelOf(L)
    rules.push(
      `.${L.key}{opacity:${L.dim}}`,
      // steps(): the head jumps a row at a time, so each glyph appears lit.
      `@keyframes k${L.key}{from{transform:translateY(0)}to{transform:translateY(${px}px)}}`,
      `.${L.key} rect{fill:url(#g${L.key});animation:k${L.key} ${period.toFixed(2)}s steps(${rows}) infinite}`,
    )
  }
  return rules.join('')
}

function buildDefs(): string {
  const grads = LAYERS.map(L => {
    const headFrac = Math.min(0.2, (1.15 * L.rowH) / trailOf(L))
    const settle = 1 - headFrac
    return (
      `<linearGradient id="g${L.key}" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="${L.color}" stop-opacity="0"/>` +
      `<stop offset="${(settle * 0.7).toFixed(3)}" stop-color="${L.color}" stop-opacity=".55"/>` +
      `<stop offset="${(settle - 0.001).toFixed(3)}" stop-color="${L.color}" stop-opacity="1"/>` +
      `<stop offset="${settle.toFixed(3)}" stop-color="${L.head}"/>` +
      `<stop offset="1" stop-color="${L.head}"/>` +
      `</linearGradient>`
    )
  }).join('')
  return (
    `<defs>${grads}<radialGradient id="v" cx="50%" cy="45%" r="75%">` +
    `<stop offset="0" stop-color="#03120a"/><stop offset="1" stop-color="#000201"/></radialGradient></defs>`
  )
}

const COLUMNS = buildColumns()
const STYLE = buildStyle()
const DEFS = buildDefs()

// Context fill (0 to 100) mapped to how much of the rain shows.
function shareFor(percent: number) {
  const p = Math.max(0, Math.min(100, percent)) / 100
  return 0.1 + 0.9 * Math.pow(p, 0.85)
}

const sceneCache = new Map<number, string>()

function sceneFor(bucket: number): string {
  const hit = sceneCache.get(bucket)
  if (hit !== undefined) return hit
  const count = Math.max(1, Math.round(COLUMNS.length * shareFor(bucket)))
  // Draw far columns first so near ones sit on top.
  const depth = (c: Column) => LAYERS.indexOf(c.layer)
  const shown = COLUMNS.slice(0, count).sort((a, b) => depth(a) - depth(b))
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">` +
    `<style>${STYLE}</style>` +
    DEFS +
    `<rect width="${W}" height="${H}" fill="url(#v)"/>` +
    shown.map(c => c.svg).join('') +
    `</svg>`
  sceneCache.set(bucket, svg)
  return svg
}

// ---------------------------------------------------------------------------
// Wiring
// ---------------------------------------------------------------------------

let percent = 0
let preview: number | undefined // set by /matrix-density to try a level

const bucketOf = (p: number) => Math.round(p / 5) * 5
const shownBucket = () => bucketOf(preview ?? percent)

// ---------------------------------------------------------------------------
// Diagnostics: what each hook saw this session, for /matrix-rain-debug.
// Lets a person check, in a surface whose debug log they can't read (a
// project thread, the mobile app), whether the hooks fire at all and which
// surface asked for the backdrop.
// ---------------------------------------------------------------------------

const seen = {
  hooks: new Map<string, number>(),
  surfaces: new Map<string, number>(),
  notes: [] as string[],
}

function saw(hook: string, note?: string) {
  seen.hooks.set(hook, (seen.hooks.get(hook) ?? 0) + 1)
  if (note !== undefined && seen.notes.length < 40) seen.notes.push(`${hook}: ${note}`)
}

const counts = (m: Map<string, number>) =>
  m.size === 0 ? 'none' : [...m].map(([k, n]) => `${k} ×${n}`).join(', ')

function report(): string {
  return [
    'matrix-rain diagnostics (this session, since the mod last loaded)',
    `hooks fired: ${counts(seen.hooks)}`,
    `Backdrop asked by surface: ${counts(seen.surfaces)}`,
    ...seen.notes.map(n => `- ${n}`),
  ].join('\n')
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    saw('session.start')
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) $.ui.toast(unpainted)

    try {
      percent = (await $.session.usage()).context.percent ?? 0
    } catch {
      percent = 0
    }

    await $.command.register({
      name: 'matrix-density',
      description: 'Preview the rain at a context fill (0-100), or "auto" to follow the real context',
    })

    await $.command.register({
      name: 'matrix-rain-debug',
      description: 'Show which matrix-rain hooks fired here and which surface asked for the rain',
    })

    let set
    try {
      set = await $.theme.set(LOOK)
      saw('theme.set', `look with style: ${set.isDrawn ? 'drawn' : `not drawn (${set.reason})`}`)
    } catch (error) {
      saw('theme.set', `style refused: ${String(error)}`)
      $.ui.log(`matrix-rain: style refused, using colors and rain only: ${String(error)}`)
      set = await $.theme.set(BASE)
      saw('theme.set', `colors and rain only: ${set.isDrawn ? 'drawn' : `not drawn (${set.reason})`}`)
    }
    if (!set.isDrawn) $.ui.status(set.reason)
    $.ui.log(`matrix-rain: session.start ran, theme ${set.isDrawn ? 'drawn' : `not drawn: ${set.reason}`}`, { to: 'debug' })

    return next(e)
  })

  on('session.measure', ($, e, next) => {
    saw('session.measure')
    const before = shownBucket()
    percent = e.context.percent ?? 0
    if (shownBucket() !== before) $.ui.invalidate('ui.render')
    return next(e)
  })

  on('command.run', { command: 'matrix-rain-debug' }, async () => {
    saw('command.run')
    return { text: report() }
  })

  on('command.run', { command: 'matrix-density' }, async ($, e) => {
    saw('command.run')
    const arg = e.args.trim().toLowerCase()
    if (arg === '' || arg === 'auto') {
      preview = undefined
      $.ui.invalidate('ui.render')
      return { text: `Rain follows the context window again (now ${Math.round(percent)}% full).` }
    }
    const n = Number(arg.replace('%', ''))
    if (!Number.isFinite(n) || n < 0 || n > 100) {
      return { text: 'Usage: /matrix-density <0-100> | auto' }
    }
    preview = n
    $.ui.invalidate('ui.render')
    return { text: `Previewing rain at ${n}% context. Run /matrix-density auto to go back.` }
  })

  // The engine asks for a Backdrop only where a surface draws one. Only the
  // terminal is ruled out (it never asks, and has no Svg): a surface that
  // draws backdrops but reports a name other than 'desktop' or 'mobile'
  // still gets the rain.
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    seen.surfaces.set(e.surface, (seen.surfaces.get(e.surface) ?? 0) + 1)
    saw('ui.render Backdrop', seen.surfaces.get(e.surface) === 1 ? `surface ${e.surface}, scene ${e.props.scene} from ${e.props.plugin}` : undefined)
    $.ui.log(`matrix-rain: Backdrop asked by surface ${e.surface}, scene ${e.props.scene}`, { to: 'debug' })
    if (e.surface === 'terminal' || e.props.scene !== SCENE) return next(e)

    const { Svg } = $.ui.resolve(e)
    const bucket = shownBucket()

    return (
      <Svg
        source={sceneFor(bucket)}
        alt={`Green glyphs falling in columns, ${bucket}% dense`}
        isInteractive
      />
    )
  })
}
