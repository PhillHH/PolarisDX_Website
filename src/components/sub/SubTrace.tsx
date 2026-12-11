import { useEffect, useRef } from 'react'

import { lengthAtY, pointAt, sampleTrace, type TraceSamples } from '../home/traceSamples'

/**
 * SC-028: die Lichtlinie der Unterseiten. Sie zweigt von der Lichtlinie der Bühne ab, bleibt je
 * Abschnitt im Rand und zeichnet sich beim Scrollen durch die Seite — wie auf der Startseite
 * (LuminousTrace), aber ohne deren Bühnen- und Galerie-Logik. Bei „Bewegung reduzieren" steht
 * die Linie fertig da; der Lichtkegel der dunklen Flächen folgt nur der Maus.
 */
const SubTrace = () => {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const svg = svgRef.current
    const root = svg?.parentElement
    if (!svg || !root) return
    const path = svg.querySelector<SVGPathElement>('[data-trace-path]')
    const glow = svg.querySelector<SVGPathElement>('[data-trace-glow]')
    const dot = svg.querySelector<SVGCircleElement>('[data-trace-dot]')
    const halo = svg.querySelector<SVGCircleElement>('[data-trace-halo]')
    const gradient = svg.querySelector<SVGLinearGradientElement>('[data-trace-gradient]')
    if (!path || !glow || !dot || !halo || !gradient) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let samples: TraceSamples | null = null
    let total = 0
    let frame = 0
    let buildFrame = 0

    const draw = () => {
      frame = 0
      if (!total || !samples) return
      const rootTop = root.getBoundingClientRect().top + window.scrollY
      const targetY = window.scrollY + window.innerHeight * 0.62 - rootTop
      const length = motion.matches ? total : Math.min(total, lengthAtY(samples, targetY))
      path.style.strokeDashoffset = `${total - length}`
      glow.style.strokeDashoffset = `${total - length}`
      const [x, y] = pointAt(samples, length)
      const display = motion.matches || length < 1 ? 'none' : ''
      for (const circle of [dot, halo]) {
        circle.setAttribute('cx', `${x}`)
        circle.setAttribute('cy', `${y}`)
        circle.style.display = display
      }
    }
    const requestDraw = () => {
      if (!frame) frame = window.requestAnimationFrame(draw)
    }
    const build = () => {
      buildFrame = 0
      const bounds = root.getBoundingClientRect()
      const width = root.clientWidth
      const height = root.scrollHeight
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`)
      svg.setAttribute('width', `${width}`)
      svg.setAttribute('height', `${height}`)
      svg.style.height = `${height}px`
      gradient.setAttribute('y2', `${height}`)
      const gutter = Math.max(14, (width - 1240) / 2 - 26)
      const left = gutter
      const right = width - gutter
      const stage = root.querySelector<HTMLElement>('[data-sub-stage]')
      const line = root.querySelector<HTMLElement>('[data-sub-line]')
      const points: Array<[number, number]> = [[width * 0.84, 0]]
      // Am Desktop zweigt die Linie von der Lichtlinie der Bühne ab, am Handy beginnt sie an
      // deren Fuß, damit sie nicht über die Eckdaten läuft.
      if (line && width > 900) {
        const lineBounds = line.getBoundingClientRect()
        points[0] = [
          Math.min(right, lineBounds.right - bounds.left - 40),
          lineBounds.top - bounds.top,
        ]
      } else if (stage) {
        const stageBounds = stage.getBoundingClientRect()
        points[0] = [right, stageBounds.bottom - bounds.top - 2]
      }
      let side = 1
      root.querySelectorAll<HTMLElement>('[data-sub-section]').forEach((section) => {
        const sectionBounds = section.getBoundingClientRect()
        const top = sectionBounds.top - bounds.top
        const x = side ? left : right
        const pad = Math.min(90, sectionBounds.height * 0.2)
        points.push([x, top + pad], [x, top + sectionBounds.height - pad])
        side = 1 - side
      })
      points.push([width * 0.5, height - 30])
      let definition = `M${points[0][0]} ${points[0][1]}`
      for (let index = 1; index < points.length; index += 1) {
        const previous = points[index - 1]
        const current = points[index]
        const dy = (current[1] - previous[1]) * 0.5
        definition += ` C${previous[0]} ${previous[1] + dy},${current[0]} ${current[1] - dy},${current[0]} ${current[1]}`
      }
      path.setAttribute('d', definition)
      glow.setAttribute('d', definition)
      samples = sampleTrace(path)
      total = samples.total
      path.style.strokeDasharray = `${total}`
      glow.style.strokeDasharray = `${total}`
      draw()
    }
    const requestBuild = () => {
      if (!buildFrame) buildFrame = window.requestAnimationFrame(build)
    }
    const spot = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || motion.matches) return
      const dark = (event.target as HTMLElement).closest<HTMLElement>('.sc025-dark')
      if (!dark) return
      const darkBounds = dark.getBoundingClientRect()
      dark.style.setProperty('--mx', `${event.clientX - darkBounds.left}px`)
      dark.style.setProperty('--my', `${event.clientY - darkBounds.top}px`)
    }
    // SC-029 „Blende": Abschnittsköpfe unterhalb des Bildschirms fahren beim Erreichen hoch.
    const heads = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-in')
          heads.unobserve(entry.target)
        }),
      { rootMargin: '0px 0px -6% 0px' },
    )
    if (!motion.matches) {
      root.classList.add('sc029-fx')
      root.querySelectorAll<HTMLElement>('.sc025-head').forEach((head) => {
        if (head.getBoundingClientRect().top < window.innerHeight) return
        head.classList.add('sc029-rv')
        heads.observe(head)
      })
    }
    const observer = new ResizeObserver(requestBuild)
    observer.observe(root)
    window.addEventListener('scroll', requestDraw, { passive: true })
    window.addEventListener('resize', requestBuild)
    window.addEventListener('load', requestBuild)
    motion.addEventListener('change', requestDraw)
    root.addEventListener('pointermove', spot as EventListener)
    void document.fonts?.ready.then(requestBuild)
    build()
    return () => {
      observer.disconnect()
      heads.disconnect()
      root.classList.remove('sc029-fx')
      window.removeEventListener('scroll', requestDraw)
      window.removeEventListener('resize', requestBuild)
      window.removeEventListener('load', requestBuild)
      motion.removeEventListener('change', requestDraw)
      root.removeEventListener('pointermove', spot as EventListener)
      window.cancelAnimationFrame(frame)
      window.cancelAnimationFrame(buildFrame)
    }
  }, [])

  return (
    <svg ref={svgRef} className="sc028-trace" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient
          id="sc028-gradient"
          data-trace-gradient
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="0"
          y2="1000"
        >
          <stop offset="0" stopColor="#8fd8fb" />
          <stop offset=".35" stopColor="#02a6e3" />
          <stop offset=".7" stopColor="#1b67b1" />
          <stop offset="1" stopColor="#02a6e3" />
        </linearGradient>
      </defs>
      {/* SC-038: Schein als breite, blasse Linie statt Weichzeichner-Filter (Safari rechnete den
          Filter über die ganze Seitenhöhe bei jedem Scroll-Bild neu). */}
      <path
        data-trace-glow
        fill="none"
        stroke="url(#sc028-gradient)"
        strokeWidth="8"
        strokeLinecap="round"
        opacity="0.22"
      />
      <path
        data-trace-path
        fill="none"
        stroke="url(#sc028-gradient)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle data-trace-halo r="10" fill="#02a6e3" opacity="0.28" />
      <circle data-trace-dot r="4.5" fill="#fff" stroke="#02a6e3" strokeWidth="2" />
    </svg>
  )
}

export default SubTrace
