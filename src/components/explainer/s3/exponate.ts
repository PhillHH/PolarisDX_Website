/**
 * Runde 6, Fassung 3 — welche Exponate in welchem Kapitel stehen. Schlüssel = Kapitel-Nummer (1–8).
 * Kapitel 1 (Reise) rendert ExplainerArticle.tsx selbst.
 */
import type { ReactElement } from 'react'
import type { FrameUi } from '../frame'
import { Methyl3 } from './methyl3'
import { Histone3 } from './histone3'
import { Rna3 } from './rna3'
import { FadenExponat } from './faden3'
import { Labor } from './labor'
import { Rauchstopp } from './rauchstopp'
import { Gesundheit } from './gesundheit'
import { Ursache3 } from './ursache3'
import { Bauplan } from './bauplan'
import { ZweiAlter, Altersuhr, AlterBloecke } from './alter'
import { Verlauf3 } from './verlauf3'
import { Fragen } from './fragen'
import { Steckbrief } from './steckbrief'

export type Exponat = (props: { ui: FrameUi }) => ReactElement
export const EXPONATE: Record<number, Exponat[]> = {
  2: [Methyl3, Histone3, Rna3],
  3: [FadenExponat],
  4: [Labor, Rauchstopp],
  5: [Gesundheit, Ursache3],
  6: [Bauplan],
  7: [ZweiAlter, Altersuhr, AlterBloecke, Verlauf3],
  8: [Fragen, Steckbrief],
}
