/** Marken im Text (siehe text.tsx): `[[w:kennung|Wort]]` und `[[q:kennung1,kennung2]]`. */
export const MUSTER = /\[\[(w|q):([^\]|]+)(?:\|([^\]]+))?\]\]/g

/** Alle Quellen-Kennungen, die in einem Text vorkommen (für die Quellenliste am Seitenende). */
export const quellenIm = (text: string): string[] =>
  [...text.matchAll(MUSTER)]
    .filter((treffer) => treffer[1] === 'q')
    .flatMap((treffer) => treffer[2].split(',').map((id) => id.trim()))

/** Text ohne Marken (für Längen, Vorleseprogramme, Suchtexte): Wort-Marken werden zum Wort, Quellen-Marken fallen weg. */
export const ohneMarken = (text: string): string =>
  text
    .replace(MUSTER, (_treffer, art: string, wert: string, label?: string) =>
      art === 'w' ? (label ?? wert) : '',
    )
    .replace(/\s+([.,;:!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim()
