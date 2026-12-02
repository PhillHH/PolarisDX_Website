import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { SEOHead, createArticleSchema, createBreadcrumbSchema } from '../seo'
import PageTransition from '../ui/PageTransition'
import SubPage from '../sub/SubPage'
import { StageCrumbs } from '../sub/SubStage'
import type { SubSheet } from '../sub/styles'
import explainerCss from '../sub/pages/explainer.css?url'
import { Icon, type FrameUi, type IconName } from './frame'
import { useMotion } from './werkzeug'
import {
  BelegProvider,
  Quellenliste,
  StufeMarke,
  type BelegUi,
  type QuellenTexte,
  type Wort,
} from './belege'
import { Faden, type FadenTexte } from './faden'
import type { Ebene } from './fuenf'
import { Text } from './text'
import { ZoomReise } from './zoomreise'
import type { ZoomLabels } from './zoomScene'
import { Kapitel } from './s3/kapitel'
import { EXPONATE } from './s3/exponate'
import { SPRUNG_LABOR } from './s3/gesundheit'
import type { SeiteTexte } from './s3/typen'
import { setzeInhalt } from './inhalt'
import {
  EXPLAINER_READ_MINUTES,
  fill,
  type ExplainerContentByLocale,
} from '../../content/articles/was-ist-epigenetik'
import { articles } from '../../data/articles'
import {
  getRelatedArticles,
  getRelatedEpigeneticsRoute,
  getRelatedServiceEntries,
} from '../../data/articleRelations'
import { serviceDetailGeneralSalesTarget } from '../../data/serviceDetail'
import { normalizeLanguage } from '../../i18n'
import { articleDateIso, formatArticleDate } from '../../lib/articleMeta'

const ARTICLE_ID = 'what_is_epigenetics'
/** Das Stylesheet dieser einen Seite; es setzt `--sc028-explainer` als Kennung auf `:root`. */
const EXPLAINER_SHEET: SubSheet = { href: explainerCss, mark: '--sc028-explainer' }
const LINK_FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2'

type Haken = {
  k: string
  lead: string
  wahl: Array<{ text: string; bild: IconName; ziel: string; faktor?: string }>
}

const BewegungSchalter = ({ off, on }: { off: string; on: string }) => {
  const [motion, setMotion] = useMotion()
  return (
    <button
      type="button"
      className="b6-btn is-quiet s7-motion"
      aria-pressed={!motion}
      onClick={() => setMotion(!motion)}
    >
      {motion ? off : on}
    </button>
  )
}

/** Früher Einstieg „Was beschäftigt Sie gerade?" – springt ins passende Kapitel (beim Labor mit vorgewähltem Faktor). */
const Einstieg = ({ haken }: { haken: Haken }) => (
  <nav className="s7-haken" aria-labelledby="s7-haken-k">
    <h2 id="s7-haken-k">{haken.k}</h2>
    <p>{haken.lead}</p>
    <ul>
      {haken.wahl.map((wahl) => (
        <li key={wahl.text}>
          <a
            href={`#${wahl.ziel}`}
            onClick={() => {
              if (wahl.faktor)
                window.dispatchEvent(
                  new CustomEvent(SPRUNG_LABOR, { detail: { faktor: wahl.faktor } }),
                )
            }}
          >
            <Icon name={wahl.bild} />
            <span>{wahl.text}</span>
          </a>
        </li>
      ))}
    </ul>
  </nav>
)

/**
 * SC-035 (Owner 2026-12-02: „Bringe das jetzt mehrsprachig auf die Webseite auf Produktion"): der
 * Artikel „Was ist Epigenetik?" in Fassung 3 „Lernerlebnis" (Werkstatt Runde 6, Drehbuch Fassung 2,
 * Auftrag vom 30.11.2026). Ersetzt den Aufbau aus SC-031/SC-033 (Zoom-Bühne + Bausteine). Aufbau:
 * Kopf (Leitgedanke, Kurz gesagt, früher Einstieg, Inhalt, Lesehilfe) · Kapitel 1 Reise ins Innere ·
 * Kapitel 2–8 mit Exponaten (selbstlaufende Vorführungen, Zeigen erklärt) · Kapitel 9 Schluss ·
 * Wörter · Quellen · Verweise und Schlussaufforderung wie die Artikelvorlage.
 *
 * Die Texte kommen je Sprache über das Routenmodul `pages/articles/was-ist-epigenetik.tsx`; die
 * Exponate lesen sie über `inhalt.ts` (gesetzt hier, bevor ein Exponat rendert).
 */
const ExplainerArticle = ({ contentByLocale }: { contentByLocale: ExplainerContentByLocale }) => {
  const { t, i18n } = useTranslation(['articles', 'common', 'home'])
  const article = articles.find((candidate) => candidate.id === ARTICLE_ID)
  if (!article) throw new Error(`${ARTICLE_ID}: published article inventory entry missing`)

  // Im Browser ist genau die Sprache aus der URL geladen (siehe `loadExplainerContent`).
  const content =
    contentByLocale[normalizeLanguage(i18n.resolvedLanguage)] ?? Object.values(contentByLocale)[0]
  if (!content) throw new Error(`${ARTICLE_ID}: article content missing`)
  setzeInhalt(content)

  const seite = content.seite as SeiteTexte
  const frameUi = content.ui as FrameUi
  const fadenTexte = (content.ui as { faden: FadenTexte }).faden
  const fuenfLabels = (content.ui as { fuenf: Record<Ebene, string> }).fuenf
  const woerter = content.woerter as Record<string, Wort>
  const haken = content.haken as Haken
  const canvas = content.canvas as ZoomLabels

  const title = t(`articles:${ARTICLE_ID}.title`)
  const seoTitle = t(`articles:${ARTICLE_ID}.seo.title`, title)
  const excerpt = t(`articles:${ARTICLE_ID}.excerpt`)
  const crumbHome = t('common:nav.home', 'Startseite')
  const crumbArticles = t('articles:ui.articles')
  const publishedIso = articleDateIso(article.datePublished)
  const relatedArticles = getRelatedArticles(article)
  const relatedServices = getRelatedServiceEntries(article)
  const epigeneticsRoute = getRelatedEpigeneticsRoute(article)
  const url = `/articles/${article.slug}`
  const lesezeit = { lesen: EXPLAINER_READ_MINUTES, gesamt: EXPLAINER_READ_MINUTES }
  const sprache = normalizeLanguage(i18n.resolvedLanguage)

  return (
    <PageTransition>
      <SEOHead
        title={seoTitle}
        description={excerpt}
        ogType="article"
        article={{
          publishedTime: publishedIso,
          author: article.author,
          section: article.category,
        }}
        structuredData={[
          createArticleSchema({
            headline: title,
            description: excerpt,
            url,
            datePublished: publishedIso,
            authorName: article.author,
            language: i18n.language,
          }),
          createBreadcrumbSchema(
            [
              { name: crumbHome, url: '/' },
              { name: crumbArticles, url: '/articles' },
              { name: title, url },
            ],
            i18n.language,
          ),
        ]}
      />

      <SubPage sheet={EXPLAINER_SHEET}>
        <BelegProvider
          ui={content.ui as BelegUi}
          texte={content.quellen as QuellenTexte}
          woerter={woerter}
        >
          <article className="xp s6 s7" data-article-template={article.slug}>
            {/* ------------------------------------------------------------ Kopf */}
            <div className="s6-top is-first" id="inhalt">
              <div className="s6-inner">
                {/* Pfad aus SubStage (wie im SC-031-Aufbau): So bleiben Rahmen und Bühne der
                    Unterseiten ein Chunk — sonst trennt Rollup sie und jede Unterseite lädt mehr. */}
                <StageCrumbs
                  variant="light"
                  className="s6-crumbs"
                  items={[
                    { label: crumbHome, href: '/' },
                    { label: crumbArticles, href: '/articles' },
                    { label: title },
                  ]}
                />
                <h1>{title}</h1>
                <p className="s7-leit">{seite.leitgedanke}</p>
                <div className="s6-quick s7-kurz">
                  <b>{seite.kurzK}</b>
                  <p>{seite.kurz}</p>
                </div>
                <Einstieg haken={haken} />
                <p
                  className="sc028-mag-meta s7-meta"
                  aria-label={t('articles:detail.vc_date_label', 'Veröffentlicht')}
                >
                  <span>{article.author}</span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={publishedIso}>
                    {formatArticleDate(article.datePublished, i18n.language)}
                  </time>
                  <span aria-hidden="true">·</span>
                  <span data-reading-minutes={EXPLAINER_READ_MINUTES}>
                    {t('articles:detail.read_time', { minutes: EXPLAINER_READ_MINUTES })}
                  </span>
                </p>
                {/* Vertrauenszeile; die Zeile mit der Lesezeit ersetzt die Meta-Zeile der Artikelvorlage darüber. */}
                <ul className="s6-meta s7-vertrauen">
                  {seite.vertrauen
                    .filter((zeile) => !zeile.includes('{{lesen}}'))
                    .map((zeile) => (
                      <li key={zeile}>{fill(zeile, lesezeit)}</li>
                    ))}
                </ul>
                <nav className="s6-toc" aria-labelledby="s7-toc-k">
                  <h2 id="s7-toc-k">{seite.inhaltK}</h2>
                  <p>{seite.inhaltLead}</p>
                  <ol>
                    {[...seite.kapitel, seite.schluss].map((kapitel) => (
                      <li key={kapitel.id}>
                        <a href={`#${kapitel.id}`} aria-label={kapitel.frage}>
                          <span className="s7-toc-lang">{kapitel.frage}</span>
                          <span className="s7-toc-kurz" aria-hidden="true">
                            {kapitel.kurz}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
                <section className="s7-lesen" aria-labelledby="s7-lesen-k">
                  <h2 id="s7-lesen-k">{seite.lesenK}</h2>
                  <div className="s7-lesen-g">
                    {seite.lesen.map((block, index) => (
                      <div key={block.k}>
                        <h3>{block.k}</h3>
                        {block.zeilen.map((zeile) => (
                          <p key={zeile}>
                            <Text>{zeile}</Text>
                          </p>
                        ))}
                        {index === 0 ? (
                          <BewegungSchalter off={seite.ui.motionOff} on={seite.ui.motionOn} />
                        ) : null}
                        {index === 1 ? (
                          <p className="s7-stufen">
                            <StufeMarke stufe="belegt" /> <StufeMarke stufe="hinweise" />{' '}
                            <StufeMarke stufe="forschung" />
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>

            {/* ------------------------------------------------------------ Kapitel 1: Reise */}
            <Kapitel
              nr={1}
              t={seite.kapitel[0]}
              faden={fadenTexte}
              fuenfLabels={fuenfLabels}
              ui={seite.ui}
            >
              <ZoomReise
                title={seite.reise.k}
                lead={seite.reise.lead}
                steps={seite.reise.steps}
                labels={canvas}
                ui={seite.reise.ui}
              />
              <p className="s7-reise-merk">
                <b>{frameUi.learn}</b> {seite.reise.merksatz}
              </p>
              <p className="s7-reise-schild">
                <Text>{seite.reise.schild}</Text>
              </p>
            </Kapitel>

            {/* ------------------------------------------------------------ Kapitel 2–8 */}
            {seite.kapitel.slice(1).map((kapitel, index) => {
              const nr = index + 2
              return (
                <Kapitel
                  key={kapitel.id}
                  nr={nr}
                  t={kapitel}
                  faden={fadenTexte}
                  fuenfLabels={fuenfLabels}
                  ui={seite.ui}
                >
                  {(EXPONATE[nr] ?? []).map((Exponat, n) => (
                    <Exponat key={n} ui={frameUi} />
                  ))}
                </Kapitel>
              )
            })}

            {/* ------------------------------------------------------------ Kapitel 9: Schluss */}
            <section className="s6-end s7-schluss" id={seite.schluss.id} aria-labelledby="s7-end-k">
              <div className="s6-inner">
                <p className="s6-k">{fill(seite.ui.kapitelK, { n: 9 })}</p>
                <h2 id="s7-end-k">{seite.schluss.frage}</h2>
                <h3>{seite.schluss.dreiK}</h3>
                <ol className="s7-drei">
                  {seite.schluss.drei.map((satz) => (
                    <li key={satz}>
                      <Text>{satz}</Text>
                    </li>
                  ))}
                </ol>
                <div className="s7-leit-ende">
                  <b>{seite.schluss.leitK}</b>
                  <p>{seite.leitgedanke}</p>
                </div>
                <Faden t={fadenTexte} gross />
                <h3>{seite.schluss.schrittK}</h3>
                <p>{seite.schluss.schrittLead}</p>
                <ol className="s7-schritte">
                  {seite.schluss.schritte.map((schritt) => (
                    <li key={schritt.titel}>
                      <b>{schritt.titel}</b>
                      <span>
                        <Text>{schritt.text}</Text>
                      </span>
                      <span className="s7-start">
                        <Text>{schritt.start}</Text>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            <section className="s6-next" id="weiter" aria-labelledby="s7-wege-k">
              <div className="s6-inner">
                <h2 id="s7-wege-k">{seite.schluss.wegeK}</h2>
                <div className="s6-next-g">
                  {seite.schluss.wege.map((weg) => (
                    <div key={weg.k}>
                      <h3>{weg.k}</h3>
                      <p>
                        <Text>{weg.text}</Text>
                      </p>
                      <Link to={weg.href}>
                        {weg.link} <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="s6-src s7-woerter" id="woerter" aria-labelledby="s7-woerter-k">
              <div className="s6-inner">
                <h2 id="s7-woerter-k">{seite.schluss.woerterK}</h2>
                <p>{seite.schluss.woerterLead}</p>
                <dl>
                  {Object.entries(woerter)
                    .sort((a, b) => a[1].word.localeCompare(b[1].word, sprache))
                    .map(([id, wort]) => (
                      <div key={id} id={`wort-${id}`}>
                        <dt>{wort.word}</dt>
                        <dd>
                          <Text>{wort.text}</Text>
                          {wort.pro ? (
                            <span>
                              {seite.ui.woerterFach}: <Text>{wort.pro}</Text>
                            </span>
                          ) : null}
                        </dd>
                      </div>
                    ))}
                </dl>
              </div>
            </section>

            <section className="s6-src" id="quellen" aria-labelledby="s7-src-k">
              <div className="s6-inner">
                <h2 id="s7-src-k">{seite.schluss.quellenK}</h2>
                <p>{seite.schluss.quellenLead}</p>
                <Quellenliste />
                <h2>{seite.schluss.hinweiseK}</h2>
                {seite.schluss.hinweise.map((hinweis) => (
                  <p key={hinweis}>{hinweis}</p>
                ))}
              </div>
            </section>

            {/* Verweise und Schlussaufforderung wie die Artikelvorlage. */}
            <section className="xp-src">
              <div className="s6-inner">
                {relatedServices.length > 0 || epigeneticsRoute ? (
                  <div className="xp-blk">
                    <h2>{t('articles:detail.related_services', 'Passende Diagnostik')}</h2>
                    <div className="sc028-rel">
                      {epigeneticsRoute ? (
                        <Link to={epigeneticsRoute.path} className={LINK_FOCUS}>
                          {t('common:nav.epigenetics')}
                          <span className="sc025-text">
                            {t('home:business_pillars.pillars.epigenetics.text')}
                          </span>
                          <span className="sc028-rel-go">
                            {t('home:business_pillars.pillars.epigenetics.cta')} →
                          </span>
                        </Link>
                      ) : null}
                      {relatedServices.map(({ service, route }) => (
                        <Link key={service.id} to={route.path} className={LINK_FOCUS}>
                          {t(`home:services.${service.translationKey}.title`, service.title)}
                          <span className="sc025-text">
                            {t(`home:services.${service.translationKey}.description`, '')}
                          </span>
                          <span className="sc028-rel-go">
                            {t('articles:detail.primary_cta', 'Passende Leistung ansehen')} →
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}

                {relatedArticles.length > 0 ? (
                  <div className="xp-blk">
                    <h2>{t('articles:ui.articles')}</h2>
                    <div className="sc028-rel">
                      {relatedArticles.map((related) => (
                        <Link
                          key={related.id}
                          to={`/articles/${related.slug}`}
                          className={LINK_FOCUS}
                        >
                          {t(`articles:${related.id}.title`)}
                          <span className="sc025-text">{t(`articles:${related.id}.excerpt`)}</span>
                          <span className="sc028-rel-go">{t('articles:ui.readMore')} →</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="sc028-sales">
                  <div>
                    <h2>
                      {t('articles:detail.cta_title', 'Lassen Sie uns über Ihre Praxis sprechen.')}
                    </h2>
                    <p>
                      {t(
                        'articles:detail.cta_subtitle',
                        'Persönliche Beratung — in unter einer Minute angefragt.',
                      )}
                    </p>
                  </div>
                  <Link
                    to={serviceDetailGeneralSalesTarget}
                    className="sc025-button focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-on-dark focus-visible:ring-offset-2 focus-visible:ring-offset-brand-deep"
                  >
                    {t('common:nav.cta_quote', 'Angebot anfragen')}
                  </Link>
                </div>
              </div>
            </section>
          </article>
        </BelegProvider>
      </SubPage>
    </PageTransition>
  )
}

export default ExplainerArticle
