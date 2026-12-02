/**
 * Runde 6 — EIN gemeinsamer Rahmen für alle Bausteine (ersetzt Führungszeile, Kurz-Erklärung,
 * Tipp-Zeile, Erklärblasen und Merkkasten der Runden 4/5).
 *
 * Aufbau von oben nach unten:
 *   Titel + ein Satz · Filmleiste (der Baustein FÜHRT SEINE SZENEN SELBST VOR, sobald er im Blick
 *   steht; anhalten, zurück, weiter, noch einmal) · Bühne (Bild + Bedienung, vom Baustein) ·
 *   „Das passiert" (Satz zur Szene) · Merksatz (steht immer da) · Erklär-Zeile ·
 *   Fuß: „Wörter erklärt", „Für Fachleute", „Bewegung anhalten", Hinweis.
 *
 * Regeln: Niemand muss klicken, um die Aussage zu bekommen. Wer ein Bedienelement anfasst, übernimmt
 * selbst — die Vorführung hält dann an und kämpft nie gegen die Hand. Nichts schwebt über
 * Bedienelementen. Jede Erklärung steht als Text unter „Wörter erklärt" (für alle erreichbar); wer
 * zeigt oder tippt, bekommt denselben Text zusätzlich in der Erklär-Zeile direkt am Bild.
 * Die Seite selbst bewegt sich nie von allein.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type React from 'react'
import { Quellen, StufeMarke, type Stufe } from './belege'
import { useBeleg } from './quellen'
import { Karte } from './karte'
import { Text } from './text'
import { ohneMarken } from './marken'
import {
  FrameContext,
  isMotionOn,
  onMotionChange,
  fill,
  readTime,
  useAktuell,
  useCanvas,
  useFrame,
  useMotion,
  useSpot,
  useTarget,
  type Evidence,
  type ExplainProps,
  type FrameUi,
  type Scene,
  type Task,
  type Term,
} from './werkzeug'

export type { Evidence, FrameUi, Scene, Task, Term } from './werkzeug'

type FilmMode = 'wait' | 'play' | 'pause' | 'end' | 'free'

type FrameProps = {
  /** Kennung für Tests und Messung (`data-explainer-widget`). */
  name: string
  ui: FrameUi
  title: string
  /** Ein Satz, höchstens 20 Wörter: Was zeigt der Baustein? */
  shows: string
  /** Die Vorführung: 2 bis 6 Szenen. Szene 0 ist die Ausgangslage. */
  scenes?: Scene[]
  /** Alt (bis alle Bausteine Szenen haben): 1 bis 3 Aufgaben; `done` kommt aus dem Zustand. */
  tasks?: Task[]
  /** Kurzer Ergebnissatz zum aktuellen Zustand (höchstens zwei kurze Sätze). */
  say: ReactNode
  sayKey: string | number
  /** Merksatz, höchstens 15 Wörter; steht immer da. */
  learn: string
  terms?: Term[]
  /** Hinweis in der Erklär-Zeile, solange nichts gezeigt wird: Einladung zum Selbst-Ausprobieren. */
  explainHint?: string
  /** Kurzer Absatz für Fachleute (Fachbegriffe, Evidenz), aufklappbar. */
  pro?: string
  /** Einschränkung als normaler Satz. */
  cap: string
  /** Wie sicher ist die Kernaussage? Drei Stufen (siehe belege.tsx). */
  level?: Stufe
  /** Quellen zur Kernaussage (Kennungen aus quellen.json); stehen als Marken an der Einordnung. */
  sources?: string[]
  /** Alt: Einordnung der Runde 6a; wird durch `level` ersetzt. */
  evidence?: Evidence
  /** Stellt den Anfang her (wird vor „Noch einmal" aufgerufen). */
  onReset?: () => void
  /** Hat der Baustein ein dauerhaft bewegtes Bild (useCanvas)? Dann zeigt der Fuß „Bewegung anhalten". */
  animated?: boolean
  /** Vertiefung, nach INHALT benannt (z. B. „Die Studien dazu"); Absätze dürfen Marken enthalten. Die Kurzfassung steht immer im Schild. */
  deep?: { title: string; body: string[] }
  /** Zusätzlicher Inhalt unter dem Merksatz (z. B. dynamische Erklärung, Ergebnis-Karten), immer sichtbar. */
  below?: ReactNode
  children: ReactNode
}

const FILM_ICONS = {
  play: 'M8 5.5v13l11-6.5z',
  pause: 'M7 5h3.6v14H7zM13.4 5H17v14h-3.6z',
  replay: 'M12 5a7 7 0 1 1-6.6 4.7l1.9.7A5 5 0 1 0 12 7v3L7.5 6 12 2z',
}

export const Frame = ({
  name,
  ui,
  title,
  shows,
  scenes,
  tasks = [],
  say,
  sayKey,
  learn,
  terms,
  explainHint,
  pro,
  cap,
  level,
  sources,
  evidence,
  onReset,
  animated,
  deep,
  below,
  children,
}: FrameProps) => {
  const uid = useId()
  const beleg = useBeleg()
  const [motion, changeMotion] = useMotion()
  const [hovered, setHovered] = useState('')
  const [pinned, setPinned] = useState('')
  const rootRef = useRef<HTMLElement>(null)
  const leave = useRef(0)
  const explained = pinned || hovered

  // ---- Vorführung ----
  const count = scenes?.length ?? 0
  const [film, setFilm] = useState<{ at: number; mode: FilmMode }>({ at: 0, mode: 'wait' })
  const scenesRef = useAktuell(scenes)
  const resetRef = useAktuell(onReset)
  const playRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLElement>(null)
  const sayRef = useRef<HTMLParagraphElement>(null)
  const elapsed = useRef(0)
  const hold = useRef(0)
  /** Zeitpunkt der letzten Mausbewegung über der Bühne (Zeigen hält die Vorführung kurz an). */
  const pointing = useRef(-1e9)
  const inView = useSpot(playRef)
  const calm = useRef(false)
  useEffect(() => {
    calm.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])
  /** Zeigt Szene `index` (stellt ihren Zustand her) und setzt die Uhr der Szene auf null. */
  const go = useCallback(
    (index: number, mode: FilmMode) => {
      const list = scenesRef.current
      if (!list?.length) return
      const at = Math.max(0, Math.min(list.length - 1, index))
      elapsed.current = 0
      hold.current = 0
      list[at].run()
      setFilm({ at, mode })
    },
    [scenesRef],
  )
  // Start von selbst: erst wenn der Baustein kurz ruhig im Blick steht — und nur, wenn Bewegung erwünscht ist.
  useEffect(() => {
    if (!count || film.mode !== 'wait' || !inView || !motion || calm.current) return undefined
    const timer = window.setTimeout(() => go(0, 'play'), 700)
    return () => window.clearTimeout(timer)
  }, [count, film.mode, inView, motion, go])
  // „Bewegung anhalten" hält auch jede Vorführung an.
  useEffect(
    () =>
      onMotionChange(() => {
        if (!isMotionOn())
          setFilm((current) => (current.mode === 'play' ? { ...current, mode: 'pause' } : current))
      }),
    [],
  )
  // Die Uhr läuft nur, solange vorgeführt wird UND der Baustein im Blick steht.
  useEffect(() => {
    if (film.mode !== 'play' || !inView) return undefined
    let frame = 0
    let before = performance.now()
    const tick = (now: number) => {
      const list = scenesRef.current ?? []
      const scene = list[film.at]
      if (!scene) return
      if (!hold.current)
        hold.current =
          scene.hold ??
          readTime(
            (scene.text ? ohneMarken(scene.text).length : undefined) ??
              sayRef.current?.querySelector('span')?.textContent?.length ??
              90,
          )
      // Wer gerade im Bild zeigt, bekommt Ruhe: Die Uhr wartet, bis die Maus 1,6 s stillsteht oder weg ist.
      if (now - pointing.current < 1600) {
        before = now
        frame = requestAnimationFrame(tick)
        return
      }
      // `__b6Speed` ist nur eine Prüfhilfe (t6f.cjs): lässt die Uhr der Vorführung schneller laufen.
      elapsed.current +=
        Math.min(100, Math.max(0, now - before)) *
        ((window as { __b6Speed?: number }).__b6Speed || 1)
      before = now
      if (barRef.current)
        barRef.current.style.transform = `scaleX(${Math.min(1, elapsed.current / hold.current)})`
      if (elapsed.current >= hold.current) {
        if (film.at < list.length - 1) go(film.at + 1, 'play')
        else setFilm({ at: film.at, mode: 'end' })
        return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [film, inView, go, scenesRef])
  const onPlay = () => {
    if (film.mode === 'play') {
      setFilm({ ...film, mode: 'pause' })
      return
    }
    if (film.mode === 'pause' && film.at < count - 1) {
      setFilm({ ...film, mode: 'play' })
      return
    }
    resetRef.current?.()
    go(0, 'play')
  }
  /** Springt zu einem Schritt (Antippen oder Zeigen in der Schrittliste); eine laufende Vorführung läuft dort weiter. */
  const jump = (index: number) => go(index, film.mode === 'play' ? 'play' : 'pause')
  /** Wer ein Bedienelement anfasst, übernimmt selbst; wer etwas erklärt haben will, bekommt Ruhe. */
  const takeOver = (event: React.SyntheticEvent) => {
    if (!count) return
    const target = event.target as Element
    if (
      target.closest?.('button, input, select, textarea, a[href], [role="switch"], [role="slider"]')
    )
      setFilm((current) => (current.mode === 'free' ? current : { ...current, mode: 'free' }))
    else if (target.closest?.('[data-b6-explain]'))
      setFilm((current) => (current.mode === 'play' ? { ...current, mode: 'pause' } : current))
  }

  // Ergebnisfeld: merkt sich seine größte Höhe (je Breite), damit darunter nichts auf und ab rückt.
  const [sayMin, setSayMin] = useState(0)
  const sayWidth = useRef(0)
  // Misst nach jedem Rendern (die größte Höhe je Breite bleibt stehen); setzt nur bei Änderung.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const el = sayRef.current
    if (!el) return
    const width = el.clientWidth
    if (width !== sayWidth.current) {
      sayWidth.current = width
      setSayMin(el.offsetHeight)
      return
    }
    if (el.offsetHeight > sayMin) setSayMin(el.offsetHeight)
  })

  const openTask = tasks.findIndex((task) => !task.done)
  const taskIndex = count
    ? film.mode === 'play' || film.mode === 'pause'
      ? film.at
      : -1
    : openTask
  const finished = count ? film.mode === 'end' : tasks.length > 0 && openTask === -1

  const explain = useCallback(
    (id: string): ExplainProps => ({
      'data-b6-explain': id,
      // Mit der Tastatur ist „Zeigen" der Fokus: Tab führt von Teil zu Teil, die Erklärung steht im Ergebnisfeld.
      tabIndex: 0,
      'aria-describedby': `${uid}-${id}`,
      onPointerEnter: (event) => {
        if (event.pointerType !== 'mouse') return
        window.clearTimeout(leave.current)
        setHovered(id)
      },
      onPointerLeave: (event) => {
        if (event.pointerType !== 'mouse') return
        leave.current = window.setTimeout(() => setHovered(''), 160)
      },
      onFocus: (event) => {
        if ((event.target as Element).matches?.(':focus-visible')) setHovered(id)
      },
      onBlur: () => setHovered(''),
      onKeyDown: (event) => {
        if (event.key === 'Escape') {
          setHovered('')
          setPinned('')
        }
      },
      onClick: () => setPinned((current) => (current === id ? '' : id)),
    }),
    [uid],
  )
  // Antippen/Klicken außerhalb eines erklärbaren Teils löst die festgehaltene Erklärung wieder.
  useEffect(() => {
    if (!pinned) return undefined
    const release = (event: PointerEvent) => {
      if (!(event.target as Element).closest?.('[data-b6-explain]')) setPinned('')
    }
    document.addEventListener('pointerdown', release)
    return () => document.removeEventListener('pointerdown', release)
  }, [pinned])
  useEffect(() => () => window.clearTimeout(leave.current), [])

  const context = useMemo(
    () => ({ taskIndex, explain, explained, ui }),
    [taskIndex, explain, explained, ui],
  )
  const term = terms?.find((item) => item.id === explained)
  const free = film.mode === 'free'
  const playIcon = film.mode === 'play' ? 'pause' : film.mode === 'end' || free ? 'replay' : 'play'
  const playLabel =
    film.mode === 'play' ? ui.pause : film.mode === 'end' || free ? ui.replay : ui.play

  return (
    <FrameContext.Provider value={context}>
      <section
        ref={rootRef}
        className="b6"
        data-explainer-widget={name}
        data-done={finished ? '' : undefined}
        data-film={count ? film.mode : undefined}
        data-film-at={count ? film.at : undefined}
      >
        <div className="b6-head">
          <h3>{title}</h3>
          <p>{shows}</p>
        </div>

        <div ref={playRef} className="b6-play">
          {scenes && count ? (
            <div className="b6-film" role="group" aria-label={ui.film}>
              <div className="b6-film-bars" aria-hidden="true">
                {scenes.map((_scene, index) => {
                  const now = !free && index === film.at
                  const full = !free && (index < film.at || film.mode === 'end')
                  return (
                    <b key={index} className={now ? 'is-now' : full ? 'is-seen' : undefined}>
                      <b
                        ref={now && film.mode !== 'end' ? barRef : undefined}
                        style={
                          now && film.mode !== 'end'
                            ? undefined
                            : { transform: full ? 'scaleX(1)' : 'scaleX(0)' }
                        }
                      />
                    </b>
                  )
                })}
              </div>
              <div className="b6-film-row">
                <button
                  type="button"
                  className="b6-film-play"
                  onClick={onPlay}
                  aria-label={playLabel}
                  title={playLabel}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d={FILM_ICONS[playIcon]} />
                  </svg>
                </button>
                <p className="b6-film-now">
                  {free ? (
                    <b>{ui.free}</b>
                  ) : film.mode === 'wait' ? (
                    <>
                      <span>{fill(ui.filmSteps, { total: count })}</span>
                      <b>{ui.play}</b>
                    </>
                  ) : (
                    <>
                      <span>{fill(ui.sceneOf, { n: film.at + 1, total: count })}</span>
                      <b key={film.at}>{scenes[film.at]?.label}</b>
                    </>
                  )}
                </p>
              </div>
            </div>
          ) : tasks.length ? (
            <ol className="b6-tasks" aria-label={ui.tasks}>
              {tasks.map((task, index) => (
                <li
                  key={task.text}
                  className={task.done ? 'is-done' : index === openTask ? 'is-now' : undefined}
                >
                  <i aria-hidden="true">{task.done ? '✓' : index + 1}</i>
                  <span>
                    {task.text}
                    {task.done ? <span className="b6-sr"> ({ui.done})</span> : null}
                  </span>
                </li>
              ))}
            </ol>
          ) : null}

          <div
            className="b6-stage"
            onClickCapture={takeOver}
            onChangeCapture={takeOver}
            onPointerMoveCapture={(event) => {
              if (event.pointerType === 'mouse') pointing.current = performance.now()
            }}
            onPointerLeave={() => {
              pointing.current = -1e9
            }}
          >
            {children}
          </div>

          {/* Das Ergebnisfeld schrumpft nie (sonst hüpft alles darunter von Szene zu Szene). Eine Erklärung
              (Zeigen/Antippen eines Bildteils) legt sich genau über dieses Feld: direkt am Bild, immer im Blick. */}
          <div className="b6-saybox" style={sayMin ? { minHeight: sayMin } : undefined}>
            {/* Während der Vorführung nicht vorlesen lassen (sonst redet die Seite von selbst); bei eigener Bedienung schon. */}
            <p ref={sayRef} className="b6-say" aria-live={film.mode === 'play' ? 'off' : 'polite'}>
              <b>{ui.result}</b> <span key={sayKey}>{say}</span>
            </p>
            {term ? (
              // Nur für Zeigen/Antippen; derselbe Text steht für alle unter „Wörter erklärt".
              <p className="b6-explain" aria-hidden="true">
                <b>{term.word}</b>
                <span>
                  <Text>{term.text}</Text>
                </span>
                {term.pro ? (
                  <small>
                    {beleg.ui.fachwort}: <Text>{term.pro}</Text>
                  </small>
                ) : null}
              </p>
            ) : null}
          </div>
        </div>

        <div className="b6-out">
          <p className={finished ? 'b6-learn is-lit' : 'b6-learn'}>
            <b>{ui.learn}</b> {learn}
          </p>
          {scenes && scenes.some((scene) => scene.text) ? (
            // Alle Schritte stehen immer da: Zeigen und Vorführung heben nur hervor, sie decken nichts auf.
            <ol className="b6-steps" aria-label={ui.steps}>
              {scenes.map((scene, index) => {
                const now = !free && film.mode !== 'wait' && index === film.at
                return (
                  <li key={index} className={now ? 'is-now' : undefined}>
                    <button
                      type="button"
                      aria-current={now ? 'step' : undefined}
                      onClick={() => jump(index)}
                      onPointerEnter={(event) => {
                        if (event.pointerType === 'mouse' && !(now && film.mode !== 'wait')) {
                          pointing.current = performance.now()
                          jump(index)
                        }
                      }}
                      onPointerMove={(event) => {
                        if (event.pointerType === 'mouse') pointing.current = performance.now()
                      }}
                    >
                      <i aria-hidden="true">{index + 1}</i>
                      <span>
                        <b>{scene.label}</b>
                        {/* Im Knopf ohne Marken: keine Links oder Wort-Karten in einem Bedienelement. */}
                        {ohneMarken(scene.text ?? '')}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          ) : null}
          {below}
          {explainHint ? <p className="b6-hint">{explainHint}</p> : null}
          {deep ? (
            <details className="b6-deep">
              <summary>{deep.title}</summary>
              {deep.body.map((absatz) => (
                <p key={absatz}>
                  <Text>{absatz}</Text>
                </p>
              ))}
            </details>
          ) : null}
        </div>

        {/* Für Vorleseprogramme und Tastatur: alle Erklärungen des Bildes als Liste (sichtbar erscheinen sie
            beim Zeigen im Ergebnisfeld; für alle zusätzlich in der Wörterliste am Seitenende). */}
        {terms?.length ? (
          <dl className="b6-sr" aria-label={ui.termsSr}>
            {terms.map((item) => (
              <div key={item.id} id={`${uid}-${item.id}`}>
                <dt>{item.word}</dt>
                <dd>
                  {ohneMarken(item.text)}
                  {item.pro ? ` ${beleg.ui.fachwort}: ${ohneMarken(item.pro)}.` : ''}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}

        <div className="b6-foot">
          <p className="b6-cap">
            {level ? (
              pro ? (
                <Karte art="wort" trigger={<StufeMarke stufe={level} />}>
                  <b>{ui.science}</b>
                  <span>{pro}</span>
                </Karte>
              ) : (
                <StufeMarke stufe={level} />
              )
            ) : evidence ? (
              <b>{ui.evidence[evidence]} </b>
            ) : null}{' '}
            <Text>{cap}</Text> <Quellen ids={sources} />
          </p>
          {onReset && !count ? (
            <button type="button" className="b6-btn is-quiet" onClick={onReset}>
              {ui.reset}
            </button>
          ) : null}
          {animated ? (
            <button
              type="button"
              className="b6-btn is-quiet"
              aria-pressed={!motion}
              onClick={() => changeMotion(!motion)}
            >
              {motion ? ui.motionOff : ui.motionOn}
            </button>
          ) : null}
        </div>
      </section>
    </FrameContext.Provider>
  )
}

// ---------------------------------------------------------------------------------------------
// Gemeinsame Bedienteile. Alle mindestens 44 px hoch, mit sichtbarem Fokus.

/** Ein/Aus-Schalter. `target` = Nummer der Aufgabe, zu der er gehört (für die ruhige Markierung). */
export const Switch = ({
  label,
  on,
  onChange,
  target,
  icon,
}: {
  label: string
  on: boolean
  onChange: (next: boolean) => void
  target?: number
  icon?: IconName
}) => {
  const mark = useTarget()
  const { ui } = useFrame()
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      className="b6-switch"
      onClick={() => onChange(!on)}
      {...(target === undefined ? {} : mark(target))}
    >
      {icon ? <Icon name={icon} /> : null}
      <span>{label}</span>
      <i aria-hidden="true">{on ? ui.on : ui.off}</i>
    </button>
  )
}

/** Normaler Knopf. `kind`: 'main' (gefüllt) oder 'quiet' (Rahmen). */
export const Btn = ({
  children,
  onClick,
  kind = 'quiet',
  disabled,
  target,
  pressed,
}: {
  children: ReactNode
  onClick: () => void
  kind?: 'main' | 'quiet'
  disabled?: boolean
  target?: number
  pressed?: boolean
}) => {
  const mark = useTarget()
  return (
    <button
      type="button"
      className={kind === 'main' ? 'b6-btn is-main' : 'b6-btn is-quiet'}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      {...(target === undefined ? {} : mark(target))}
    >
      {children}
    </button>
  )
}

/** Auswahl „eins von mehreren" als Knopfreihe. */
export const Choice = ({
  label,
  options,
  value,
  onChange,
  target,
}: {
  label: string
  options: string[]
  value: number
  onChange: (index: number) => void
  target?: (index: number) => number | undefined
}) => {
  const mark = useTarget()
  return (
    <div className="b6-choice" role="group" aria-label={label}>
      {options.map((name, index) => {
        const task = target?.(index)
        return (
          <button
            key={name}
            type="button"
            className="b6-btn is-quiet"
            aria-pressed={value === index}
            onClick={() => onChange(index)}
            {...(task === undefined ? {} : mark(task))}
          >
            {name}
          </button>
        )
      })}
    </div>
  )
}

/** Schieberegler mit Beschriftung an beiden Enden. */
export const Range = ({
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
  low,
  high,
  target,
  valueText,
}: {
  label: string
  min: number
  max: number
  step?: number
  value: number
  onChange: (next: number) => void
  low: string
  high: string
  target?: number
  /** Was ein Vorleseprogramm statt der Zahl ansagt, z. B. „dicht". */ valueText?: string
}) => {
  const mark = useTarget()
  return (
    <label className="b6-range" {...(target === undefined ? {} : mark(target))}>
      <span className="b6-range-k">{label}</span>
      <span className="b6-range-row">
        <span>{low}</span>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-valuetext={valueText}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <span>{high}</span>
      </span>
    </label>
  )
}

/**
 * Anzeige (kein Bedienelement): Balken von der Mitte aus. `value` -1 (leiser), 0 (normal), +1 (lauter).
 * `both`: zwei Einflüsse ziehen in entgegengesetzte Richtung — das wird NICHT verrechnet, sondern als
 * „beides" gezeigt. Die Richtung steht immer auch als Wort da, nie nur als Farbe.
 */
export const Level = ({
  label,
  value,
  both,
  explainId,
}: {
  label: string
  value: number
  both?: boolean
  explainId?: string
}) => {
  const { ui, explain, explained } = useFrame()
  const v = Math.max(-1, Math.min(1, value))
  const state = both ? 'is-both' : v > 0.05 ? 'is-more' : v < -0.05 ? 'is-less' : ''
  const word = both ? ui.both : v > 0.05 ? ui.more : v < -0.05 ? ui.less : ui.normal
  return (
    <div
      className={['b6-level', state, explainId && explained === explainId ? 'is-explained' : '']
        .filter(Boolean)
        .join(' ')}
      {...(explainId ? explain(explainId) : {})}
    >
      <span className="b6-level-k">{label}</span>
      <span className="b6-level-bar" aria-hidden="true">
        {both ? (
          <>
            <i className="is-less" style={{ '--v': '-0.7' } as React.CSSProperties} />
            <i className="is-more" style={{ '--v': '0.7' } as React.CSSProperties} />
          </>
        ) : (
          <i style={{ '--v': String(v) } as React.CSSProperties} />
        )}
      </span>
      <span className="b6-level-w">{word}</span>
    </div>
  )
}

/** Liste kurzer Marken mit Richtung, z. B. „↑ Energie". Reine Aufzählung, kein zusammengesetzter Satz. */
export const Chips = ({ items }: { items: Array<{ label: string; dir?: 'more' | 'less' }> }) => {
  const { ui } = useFrame()
  return (
    <ul className="b6-chips">
      {items.map((item) => (
        <li key={item.label + (item.dir ?? '')} className={item.dir ? `is-${item.dir}` : undefined}>
          {item.dir ? (
            <>
              <span aria-hidden="true">{item.dir === 'more' ? '↑' : '↓'}</span>
              <span className="b6-sr">{item.dir === 'more' ? ui.more : ui.less}: </span>
            </>
          ) : null}
          {item.label}
        </li>
      ))}
    </ul>
  )
}

// ---------------------------------------------------------------------------------------------
// Schauwert: Bilder, Leuchtanzeigen, lebendige Zeichnungen. Alles rein dekorativ (aria-hidden) —
// was das Bild zeigt, steht immer auch als Text da.

const ICONS = {
  bewegung:
    'M15 5.5a1.8 1.8 0 1 0 0-.01M8 21l3.2-5.6 3.3 2.3V21M11.5 15.2l1.2-5.4-3.4 1-1.8 3M12.7 9.8l3 2.2 3-.8',
  ernaehrung:
    'M12 7.5c-3-2.2-7.2-.2-7.2 5 0 4.6 3 8 5 8 .9 0 1.4-.6 2.2-.6s1.3.6 2.2.6c2 0 5-3.4 5-8 0-5.2-4.2-7.2-7.2-5zM12 7.5c0-2 1-3.6 3-4.2',
  stress: 'M3 12h4l2-6 4 12 2-6h6',
  schlaf: 'M20 14.2A8 8 0 1 1 9.8 4a6.4 6.4 0 0 0 10.2 10.2z',
  infekt:
    'M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 3v4.5M12 16.5V21M3 12h4.5M16.5 12H21M5.6 5.6l3.2 3.2M15.2 15.2l3.2 3.2M5.6 18.4l3.2-3.2M15.2 8.8l3.2-3.2',
  alter: 'M7 3h10M7 21h10M8 3c0 5 8 5.5 8 9s-8 4-8 9M16 3c0 5-8 5.5-8 9s8 4 8 9',
  energie: 'M13 2.5 5.5 13.5h5.5l-1 8 7.5-11h-5.5z',
  muskel: 'M3 10v4M6 7.5v9M18 7.5v9M21 10v4M6 12h12',
  entzuendung:
    'M12 3c1 4 5.2 5.2 5.2 10.2a5.2 5.2 0 0 1-10.4 0c0-2 1-3.2 2-4.2 0 2 1 3 2.1 3 0-3-.9-5 1.1-9z',
  abwehr: 'M12 3l7 3v5.2c0 4.9-3 7.8-7 9.8-4-2-7-4.9-7-9.8V6z',
  uhr: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5V12l3 2',
  herz: 'M12 20s-7-4.6-7-10.2A4 4 0 0 1 12 7.4a4 4 0 0 1 7 2.4C19 15.4 12 20 12 20z',
  kreislauf:
    'M4.5 12a7.5 7.5 0 0 1 13-5.1M19.5 12a7.5 7.5 0 0 1-13 5.1M17.5 3.5v3.6h-3.6M6.5 20.5v-3.6h3.6',
  tropfen: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',
  gehirn:
    'M9 4.5A3 3 0 0 0 6 7.4 3.2 3.2 0 0 0 4.5 13 3.2 3.2 0 0 0 9 18.5V4.5zM15 4.5a3 3 0 0 1 3 2.9A3.2 3.2 0 0 1 19.5 13 3.2 3.2 0 0 1 15 18.5V4.5zM9 9.5h-2M15 9.5h2M9 14h-2.5M15 14h2.5',
  zelle:
    'M12 3.5c5 0 8.5 3.4 8.5 8.5S17 20.5 12 20.5 3.5 17 3.5 12 7 3.5 12 3.5zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  dna: 'M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9M8.5 7h7M8.5 17h7M10 12h4',
  zettel: 'M5 4h14v11l-5 5H5zM14 20v-5h5',
  messwert: 'M4 20V4M4 20h16M7.5 15.5l3.5-4 3 2.5 4.5-6',
  frage:
    'M9 9a3 3 0 1 1 4.2 2.7c-.9.5-1.2 1-1.2 2.3M12 17.5v.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  person: 'M12 4.5a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4zM5.5 20c.6-4 3.1-6 6.5-6s5.9 2 6.5 6',
  leber:
    'M3.5 9.5c0-2.5 2.5-4 6-4h6c3 0 5 1.6 5 4 0 2.2-1.8 3.6-4.5 4.2-2.6.6-4.6 1.8-6.2 3.8-.9 1.1-2.5 1.2-3.6.2C4.4 16 3.5 13 3.5 9.5z',
  spanne: 'M3 12h18M3 8v8M21 8v8M7 12a5 5 0 0 1 10 0',
  punkte:
    'M6 6.5a1.5 1.5 0 1 0 0 .01M12 6.5a1.5 1.5 0 1 0 0 .01M18 6.5a1.5 1.5 0 1 0 0 .01M6 12a1.5 1.5 0 1 0 0 .01M12 12a1.5 1.5 0 1 0 0 .01M18 12a1.5 1.5 0 1 0 0 .01M6 17.5a1.5 1.5 0 1 0 0 .01M12 17.5a1.5 1.5 0 1 0 0 .01M18 17.5a1.5 1.5 0 1 0 0 .01',
  sitzen: 'M10 4.5a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6zM9 10.5v5h6l1.5 5M9 15.5H6V21M5 12.5h3',
  haken: 'M4.5 12.5l4.5 4.5 10.5-10.5',
  kreuz: 'M6 6l12 12M18 6 6 18',
  welle: 'M3 12c2.5-6 5-6 7.5 0s5 6 7.5 0c.8-2 1.7-3.3 3-3.8',
  waage: 'M12 4v16M5 20h14M5 8h14M5 8l-2.5 6a2.5 2.5 0 0 0 5 0zM19 8l-2.5 6a2.5 2.5 0 0 0 5 0z',
  signal: 'M4.5 16a7.5 7.5 0 0 1 15 0M8 16a4 4 0 0 1 8 0M12 16v.01',
  lupe: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.3 15.3 20 20',
  rauch:
    'M3 16.5h13v3H3zM18.5 16.5v3M21 16.5v3M18.5 13c0-2-2.5-2-2.5-4s1.5-2.5 1.5-4M21 13c0-2.5-1.5-3-1.5-5',
  glas: 'M7 3.5h10l-1 7a4 4 0 0 1-8 0zM12 14.5V20M8.5 20.5h7',
  blatt: 'M5 19c0-8 5-13 14-14 0 9-5 14-13 14M5 19c3-5 6-8 10-10',
  menschen:
    'M8.5 5a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4zM16 6.5a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM3 19c.4-3.4 2.5-5.2 5.5-5.2S13.600 15.600 14 19M14.800 14.300c3 0 5.2 1.400 5.700 4.700',
} as const
export type IconName = keyof typeof ICONS
/** Kleines Linienbild im Stil der Website. Rein dekorativ. */
export const Icon = ({ name }: { name: IconName }) => (
  <svg className="b6-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d={ICONS[name]} />
  </svg>
)

/**
 * Leuchtanzeige wie an einem Mischpult (kein Bedienelement): vier Lichter nach oben = lauter (blau),
 * vier nach unten = leiser (orange), Mitte = normal. `both`: zwei Einflüsse ziehen entgegengesetzt —
 * das wird nicht verrechnet, sondern als „beides" gezeigt. Die Richtung steht immer auch als Wort da.
 */
export const Meter = ({
  label,
  value,
  both,
  icon,
  explainId,
}: {
  label: string
  value: number
  both?: boolean
  icon?: IconName
  explainId?: string
}) => {
  const { ui, explain, explained } = useFrame()
  const state = both ? 'both' : value > 0.05 ? 'more' : value < -0.05 ? 'less' : 'normal'
  const word =
    state === 'both' ? ui.both : state === 'more' ? ui.more : state === 'less' ? ui.less : ui.normal
  const lit = (direction: 'more' | 'less', n: number) =>
    state === direction || (state === 'both' && n <= 2)
  return (
    <div
      className={[
        'b6-meter',
        `is-${state}`,
        explainId && explained === explainId ? 'is-explained' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      {...(explainId ? explain(explainId) : {})}
    >
      <span className="b6-meter-leds" aria-hidden="true" key={state}>
        {[4, 3, 2, 1].map((n) => (
          <i
            key={`m${n}`}
            className={lit('more', n) ? 'is-on is-more' : undefined}
            style={{ '--n': n } as React.CSSProperties}
          />
        ))}
        <i className="is-mid" />
        {[1, 2, 3, 4].map((n) => (
          <i
            key={`l${n}`}
            className={lit('less', n) ? 'is-on is-less' : undefined}
            style={{ '--n': n } as React.CSSProperties}
          />
        ))}
      </span>
      {icon ? <Icon name={icon} /> : null}
      <span className="b6-meter-k">{label}</span>
      <span className="b6-meter-w">{word}</span>
    </div>
  )
}

/**
 * Die DNA als sich langsam drehender Doppelstrang (Canvas, dekorativ) mit ihren Buchstaben darunter.
 * `marks`: Stellen (ab 0), an denen ein Klebezettel leuchtet.
 */
export const DnaStrip = ({
  letters,
  marks = [],
  label,
  note,
}: {
  letters: string
  marks?: number[]
  label: string
  note?: string
}) => {
  const canvas = useCanvas((ctx, width, height, time) => {
    const count = letters.length
    const step = width / count
    const middle = height / 2
    const amplitude = height * 0.3
    const phase = (x: number) => (x / step) * 0.82 + time * 0.9
    for (let i = 0; i < count; i++) {
      const x = step * (i + 0.5)
      const sine = Math.sin(phase(x))
      ctx.beginPath()
      ctx.moveTo(x, middle + sine * amplitude)
      ctx.lineTo(x, middle - sine * amplitude)
      ctx.strokeStyle = `rgba(255,255,255,${0.12 + 0.2 * Math.abs(sine)})`
      ctx.lineWidth = 1.5
      ctx.stroke()
    }
    for (const side of [1, -1]) {
      ctx.beginPath()
      for (let x = 0; x <= width; x += 3) {
        const y = middle + side * Math.sin(phase(x)) * amplitude
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.strokeStyle = side > 0 ? 'rgba(143,216,251,0.95)' : 'rgba(255,255,255,0.6)'
      ctx.lineWidth = 2.2
      ctx.shadowColor = 'rgba(143,216,251,0.6)'
      ctx.shadowBlur = side > 0 ? 8 : 0
      ctx.stroke()
      ctx.shadowBlur = 0
    }
    for (const index of marks) {
      const x = step * (index + 0.5)
      const y = middle + Math.sin(phase(x)) * amplitude
      ctx.beginPath()
      ctx.arc(x, y, 5, 0, Math.PI * 2)
      ctx.fillStyle = '#fffbeb'
      ctx.shadowColor = '#fffbeb'
      ctx.shadowBlur = 12
      ctx.fill()
      ctx.shadowBlur = 0
    }
  })
  return (
    <div className="b6-dna">
      <canvas ref={canvas} aria-hidden="true" />
      <p>
        <span>{label}</span>
        <code aria-hidden="true">{letters}</code>
        {note ? <b>{note}</b> : null}
      </p>
    </div>
  )
}
