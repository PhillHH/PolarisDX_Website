/**
 * SC-038: Stuetzpunkte der Lichtlinie (Startseite `LuminousTrace`, Unterseiten `SubTrace`).
 *
 * Safari rechnet `getPointAtLength` auf einem seitenlangen Pfad langsam. Vorher lief je
 * Scroll-Bild eine Suche mit 19 Aufrufen, der Lichtimpuls rief dazu in jedem Bild
 * `getTotalLength`. Jetzt wird der Pfad einmal je Aufbau abgetastet; Scrollen und Impuls lesen nur
 * noch diese Tabelle.
 */
export interface TraceSamples {
  total: number
  lengths: Float64Array
  xs: Float64Array
  ys: Float64Array
}

/** Abstand der Stuetzpunkte in Pixeln Pfadlaenge (bei sehr langen Pfaden hoechstens 4000 Punkte). */
const STEP = 8
const MAX_SAMPLES = 4000

export function sampleTrace(path: SVGPathElement): TraceSamples {
  const total = path.getTotalLength()
  const count = Math.max(2, Math.min(MAX_SAMPLES, Math.ceil(total / STEP) + 1))
  const lengths = new Float64Array(count)
  const xs = new Float64Array(count)
  const ys = new Float64Array(count)
  for (let index = 0; index < count; index += 1) {
    const length = (total * index) / (count - 1)
    const point = path.getPointAtLength(length)
    lengths[index] = length
    xs[index] = point.x
    ys[index] = point.y
  }
  return { total, lengths, xs, ys }
}

/** Punkt bei Pfadlaenge `length`, linear zwischen den Stuetzpunkten. */
export function pointAt(samples: TraceSamples, length: number): [number, number] {
  const { total, lengths, xs, ys } = samples
  const last = lengths.length - 1
  if (length <= 0 || last < 1) return [xs[0], ys[0]]
  if (length >= total) return [xs[last], ys[last]]
  const position = (length / total) * last
  const index = Math.floor(position)
  const share = position - index
  return [
    xs[index] + (xs[index + 1] - xs[index]) * share,
    ys[index] + (ys[index + 1] - ys[index]) * share,
  ]
}

/**
 * Pfadlaenge, bei der die Linie die Hoehe `targetY` erreicht (die Linie laeuft abwaerts). Wie die
 * fruehere Suche auf dem Pfad: die letzte Stelle, deren Hoehe noch unter `targetY` liegt.
 */
export function lengthAtY(samples: TraceSamples, targetY: number): number {
  const { lengths, ys } = samples
  let low = 0
  let high = ys.length - 1
  if (ys[0] >= targetY) return 0
  if (ys[high] < targetY) return samples.total
  while (high - low > 1) {
    const middle = (low + high) >> 1
    if (ys[middle] < targetY) low = middle
    else high = middle
  }
  const span = ys[high] - ys[low]
  const share = span > 0 ? (targetY - ys[low]) / span : 0
  return lengths[low] + (lengths[high] - lengths[low]) * share
}

/** Kurzes Teilstueck `from`…`to` als eigener Pfad: kleine Flaeche statt der ganzen Seitenhoehe. */
export function segmentPath(samples: TraceSamples, from: number, to: number): string {
  const start = Math.max(0, from)
  const end = Math.min(samples.total, to)
  if (end <= start) return ''
  const [x0, y0] = pointAt(samples, start)
  let definition = `M${x0.toFixed(1)} ${y0.toFixed(1)}`
  const step = samples.total / Math.max(1, samples.lengths.length - 1)
  for (let length = Math.ceil(start / step) * step; length < end; length += step) {
    if (length <= start) continue
    const [x, y] = pointAt(samples, length)
    definition += `L${x.toFixed(1)} ${y.toFixed(1)}`
  }
  const [x1, y1] = pointAt(samples, end)
  return `${definition}L${x1.toFixed(1)} ${y1.toFixed(1)}`
}
