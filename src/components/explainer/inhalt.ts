import type { ExplainerContent, ExplainerPart } from '../../content/articles/was-ist-epigenetik'

/**
 * SC-035: Texte der Sprache, die gerade gerendert wird.
 *
 * Die Exponate (s3/*) lesen ihre Texte über `teil('labor')` usw. — ein Stellvertreter, der jeden
 * Zugriff an die Texte der aktuellen Sprache weitergibt. So bleibt der Code der Exponate so, wie er
 * im Entwurf geprüft wurde (Zugriffe wie `T.faktoren`), und jede Sprache bekommt ihre eigenen Texte.
 *
 * Gesetzt wird die Sprache von `ExplainerArticle` beim Rendern, bevor ein Exponat rendert. Das ist
 * sicher, weil der Server synchron rendert (`renderToString`, eine Anfrage nach der anderen) und
 * der Browser nur eine Sprache lädt (siehe `loadExplainerContent`). Ein Zugriff auf Texte schon
 * beim Laden eines Moduls ist ein Fehler und wirft — abgeleitete Werte gehen über `jeInhalt`.
 */
let aktuell: ExplainerContent | null = null

export const setzeInhalt = (inhalt: ExplainerContent): void => {
  aktuell = inhalt
}

const holen = (): ExplainerContent => {
  if (!aktuell) throw new Error('Explainer: Texte noch nicht gesetzt (setzeInhalt fehlt)')
  return aktuell
}

const ziel = (key: ExplainerPart, pfad?: string): object => {
  const part = holen()[key] as Record<string, unknown>
  return (pfad ? part[pfad] : part) as object
}

/** Stellvertreter für einen Teil der Texte (optional ein Unterobjekt `pfad`). */
export const teil = <T extends object>(key: ExplainerPart, pfad?: string): T =>
  new Proxy({} as T, {
    get: (_target, property) => Reflect.get(ziel(key, pfad), property) as unknown,
    has: (_target, property) => Reflect.has(ziel(key, pfad), property),
    ownKeys: () => Reflect.ownKeys(ziel(key, pfad)),
    getOwnPropertyDescriptor: (_target, property) => {
      const descriptor = Reflect.getOwnPropertyDescriptor(ziel(key, pfad), property)
      return descriptor ? { ...descriptor, configurable: true } : undefined
    },
  })

/** Ein aus den Texten abgeleiteter Wert, einmal je Sprache berechnet. */
export const jeInhalt = <T>(rechne: () => T): (() => T) => {
  const cache = new WeakMap<ExplainerContent, T>()
  return () => {
    const inhalt = holen()
    if (!cache.has(inhalt)) cache.set(inhalt, rechne())
    return cache.get(inhalt) as T
  }
}
