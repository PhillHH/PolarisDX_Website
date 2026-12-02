/**
 * Runde 6 — Die fünf Erklärungsebenen eines Themas, immer sichtbar (kein Aufklapper):
 *   Was passiert? · Warum ist das wichtig? · Was kann ich beeinflussen? · Was ist das Ergebnis? ·
 *   Was sagt die Wissenschaft? (mit Stufe und Quellen direkt am Satz)
 * Die Texte dürfen unterstrichene Wörter und Quellen-Marken enthalten (siehe text.tsx).
 */
import { Icon, type IconName } from './frame'
import { Quellen, StufeMarke, type Stufe } from './belege'
import { Text } from './text'

export const EBENEN = [
  'was_passiert',
  'warum_wichtig',
  'was_kann_ich',
  'ergebnis',
  'wissenschaft',
] as const
export type Ebene = (typeof EBENEN)[number]
export type FuenfTexte = Record<Ebene, string> & { stufe: Stufe; quellen?: string[] }
const BILD: Record<Ebene, IconName> = {
  was_passiert: 'zelle',
  warum_wichtig: 'herz',
  was_kann_ich: 'person',
  ergebnis: 'messwert',
  wissenschaft: 'lupe',
}

export const Fuenf = ({
  t,
  labels,
  label,
}: {
  t: FuenfTexte
  labels: Record<Ebene, string>
  label: string
}) => (
  <dl className="s6-five" aria-label={label}>
    {EBENEN.map((ebene) => (
      <div key={ebene} className={`is-${ebene}`}>
        <dt>
          <Icon name={BILD[ebene]} />
          {labels[ebene]}
        </dt>
        <dd>
          {ebene === 'wissenschaft' ? (
            <>
              <StufeMarke stufe={t.stufe} /> <Text>{t[ebene]}</Text> <Quellen ids={t.quellen} />
            </>
          ) : (
            <Text>{t[ebene]}</Text>
          )}
        </dd>
      </div>
    ))}
  </dl>
)
