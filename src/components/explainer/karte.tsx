/**
 * Runde 6 — Karte am Wort: Zeigen (Maus), Tastatur-Fokus oder Antippen öffnet eine kleine Karte direkt
 * unter dem Auslöser. Für unterstrichene Wörter im Fließtext und für Quellen-Marken.
 *
 * Regeln (WCAG 1.4.13): Die Karte lässt sich mit Esc schließen, bleibt offen, solange Zeiger oder Fokus
 * auf Auslöser oder Karte liegen, und der Zeiger kann in die Karte wandern. Ein Klick oder Antippen hält
 * sie fest, bis man woanders hin klickt. Es ist immer nur eine Karte offen. Im Baustein selbst gibt es
 * keine Karten – dort steht die Erklärung im Ergebnisfeld.
 */
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'
import type React from 'react'

let schliesseOffene: (() => void) | null = null

type Props = {
  /** 'wort': Auslöser ist ein Knopf mit dem Wort. 'quelle': Auslöser ist ein Link (führt zur Studie). */
  art: 'wort' | 'quelle'
  /** Bei 'wort' der sichtbare Text, bei 'quelle' der fertige Link. */
  trigger: ReactNode
  children: ReactNode
}

export const Karte = ({ art, trigger, children }: Props): ReactElement => {
  const [offen, setOffen] = useState(false)
  const fest = useRef(false)
  const huelle = useRef<HTMLSpanElement>(null)
  const karte = useRef<HTMLSpanElement>(null)
  const warte = useRef(0)
  const id = useId()

  const zu = useCallback(() => {
    window.clearTimeout(warte.current)
    fest.current = false
    setOffen(false)
  }, [])
  const auf = useCallback(() => {
    window.clearTimeout(warte.current)
    if (schliesseOffene && schliesseOffene !== zu) schliesseOffene()
    schliesseOffene = zu
    setOffen(true)
  }, [zu])
  useEffect(
    () => () => {
      window.clearTimeout(warte.current)
      if (schliesseOffene === zu) schliesseOffene = null
    },
    [zu],
  )

  // Karte im Bild halten: nach links rücken, wenn sie rechts über den Rand ragen würde.
  useLayoutEffect(() => {
    const el = karte.current
    const anker = huelle.current
    if (!offen || !el || !anker) return
    el.style.setProperty('--ruck', '0px')
    const rand = 16
    const box = el.getBoundingClientRect()
    let ruck = 0
    if (box.right > window.innerWidth - rand) ruck = window.innerWidth - rand - box.right
    if (box.left + ruck < rand) ruck = rand - box.left
    el.style.setProperty('--ruck', `${Math.round(ruck)}px`)
  }, [offen])

  // Offen: Esc schließt; Klick oder Tipp außerhalb schließt.
  useEffect(() => {
    if (!offen) return undefined
    const taste = (event: KeyboardEvent) => {
      if (event.key === 'Escape') zu()
    }
    const druck = (event: PointerEvent) => {
      if (!huelle.current?.contains(event.target as Node)) zu()
    }
    document.addEventListener('keydown', taste)
    document.addEventListener('pointerdown', druck)
    return () => {
      document.removeEventListener('keydown', taste)
      document.removeEventListener('pointerdown', druck)
    }
  }, [offen, zu])

  const zeiger = {
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      window.clearTimeout(warte.current)
      warte.current = window.setTimeout(auf, 110)
    },
    onPointerLeave: (event: React.PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      window.clearTimeout(warte.current)
      if (!fest.current) warte.current = window.setTimeout(zu, 240)
    },
  }
  const fokus = {
    onFocus: (event: React.FocusEvent) => {
      if ((event.target as Element).matches?.(':focus-visible')) auf()
    },
    onBlur: (event: React.FocusEvent) => {
      if (!huelle.current?.contains(event.relatedTarget as Node | null) && !fest.current) zu()
    },
  }

  return (
    <span
      ref={huelle}
      className={offen ? `s6-kt is-${art} is-offen` : `s6-kt is-${art}`}
      {...zeiger}
      {...fokus}
    >
      {art === 'wort' ? (
        <button
          type="button"
          className="s6-kt-w"
          aria-expanded={offen}
          aria-controls={offen ? id : undefined}
          onClick={() => {
            if (offen && fest.current) zu()
            else {
              auf()
              fest.current = true
            }
          }}
        >
          {trigger}
        </button>
      ) : (
        <span aria-describedby={offen ? id : undefined}>{trigger}</span>
      )}
      {offen ? (
        <span ref={karte} id={id} role="note" className="s6-kt-c">
          {children}
        </span>
      ) : null}
    </span>
  )
}
