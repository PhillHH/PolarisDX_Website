import { describe, expect, it } from 'vitest'

import { lengthAtY, pointAt, sampleTrace, segmentPath } from './traceSamples'

// Gerade Linie von (100, 0) nach (100, 1000): Pfadlaenge = Hoehe.
const fakePath = (total: number) =>
  ({
    getTotalLength: () => total,
    getPointAtLength: (length: number) => ({ x: 100, y: length }),
  }) as unknown as SVGPathElement

describe('traceSamples (SC-038)', () => {
  it('tastet den Pfad einmal ab und liest Punkte aus der Tabelle', () => {
    const samples = sampleTrace(fakePath(1000))
    expect(samples.total).toBe(1000)
    expect(samples.lengths.length).toBe(126)
    expect(pointAt(samples, 503)).toEqual([100, 503])
    expect(pointAt(samples, -5)).toEqual([100, 0])
    expect(pointAt(samples, 5000)).toEqual([100, 1000])
  })

  it('findet die Laenge zur Hoehe wie die fruehere Suche auf dem Pfad', () => {
    const samples = sampleTrace(fakePath(1000))
    expect(lengthAtY(samples, 612)).toBeCloseTo(612, 6)
    expect(lengthAtY(samples, -10)).toBe(0)
    expect(lengthAtY(samples, 2000)).toBe(1000)
  })

  it('begrenzt die Zahl der Stuetzpunkte bei sehr langen Pfaden', () => {
    expect(sampleTrace(fakePath(100_000)).lengths.length).toBe(4000)
  })

  it('liefert fuer den Lichtimpuls nur ein kurzes Teilstueck', () => {
    const samples = sampleTrace(fakePath(1000))
    const definition = segmentPath(samples, 300, 346)
    expect(definition.startsWith('M100.0 300.0')).toBe(true)
    expect(definition.endsWith('L100.0 346.0')).toBe(true)
    expect(segmentPath(samples, 990, 1036).endsWith('L100.0 1000.0')).toBe(true)
    expect(segmentPath(samples, 500, 500)).toBe('')
  })
})
