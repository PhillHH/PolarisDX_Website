import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { SEOHead, createArticleSchema, createBreadcrumbSchema } from '../seo'
import PageTransition from '../ui/PageTransition'
import SubPage from '../sub/SubPage'
import SubStage from '../sub/SubStage'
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
import { HeroBild } from './heroBild'
import { LISTE } from './quellen'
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
  const category = t(`common:category.${article.category}`, article.category)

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
            {/* ------------------------------------------------------------ Bühne (SC-036) */}
            <SubStage
              titleId="xp-h1"
              breadcrumbs={[
                { label: crumbHome, href: '/' },
                { label: crumbArticles, href: '/articles' },
                { label: title },
              ]}
              eyebrow={`${category} · ${t('articles:detail.longread', 'Long-Read')}`}
              title={title}
              lead={<p>{seite.leitgedanke}</p>}
              actions={
                <>
                  <a href={`#${seite.kapitel[0].id}`} className="sc025-button">
                    {seite.reise.k}
                    <ArrowDown aria-hidden="true" />
                  </a>
                  <a href="#inhalt-liste" className="sc025-underlink">
                    <span>{seite.inhaltK}</span>
                    <ArrowRight aria-hidden="true" />
                  </a>
                </>
              }
              note={
                <p
                  className="sc028-mag-meta"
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
              }
              facts={[
                { label: seite.hero.kapitel, value: String(seite.kapitel.length + 1) },
                { label: seite.hero.woerter, value: String(Object.keys(woerter).length) },
                { label: seite.hero.studien, value: String(LISTE.length) },
                { label: seite.hero.minuten, value: String(EXPLAINER_READ_MINUTES) },
              ]}
              factsLabel={seite.ui.fuenfK}
              aside={<HeroBild labels={canvas} />}
              data={{ 'data-explainer-hero': true }}
            />

            {/* ------------------------------------------------------------ Kurz gesagt + Einstieg */}
            <section
              className="sc025-s s7-s s7-intro"
              id="inhalt"
              data-sub-section
              aria-labelledby="s7-kurz-k"
            >
              <div className="sc025-inner s7-intro-g">
                <div>
                  <h2 id="s7-kurz-k" className="sc025-kicker">
                    {seite.kurzK}
                  </h2>
                  <p className="sc025-mid s7-kurz">{seite.kurz}</p>
                  {/* Vertrauenszeile; die Lesezeit steht schon in der Bühne. */}
                  <ul className="s7-vertrauen">
                    {seite.vertrauen
                      .filter((zeile) => !zeile.includes('{{lesen}}'))
                      .map((zeile) => (
                        <li key={zeile}>{fill(zeile, lesezeit)}</li>
                      ))}
                  </ul>
                </div>
                <Einstieg haken={haken} />
              </div>
            </section>

            {/* ------------------------------------------------------------ Inhalt + Lesehilfe */}
            <section
              className="sc025-s sc025-tint s7-s"
              id="inhalt-liste"
              data-sub-section
              aria-labelledby="s7-toc-k"
            >
              <div className="sc025-inner">
                <div className="sc025-head">
                  <span className="sc025-kicker">{seite.inhaltK}</span>
                  <h2 id="s7-toc-k" className="sc025-h2">
                    {seite.inhaltLead}
                  </h2>
                </div>
                <ol className="s7-toc-g">
                  {[...seite.kapitel, seite.schluss].map((kapitel, index) => (
                    <li key={kapitel.id}>
                      <a href={`#${kapitel.id}`} aria-label={kapitel.frage}>
                        <span className="sc028-n" aria-hidden="true">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="s7-toc-lang">{kapitel.frage}</span>
                        <span className="s7-toc-kurz" aria-hidden="true">
                          {kapitel.kurz}
                        </span>
                      </a>
                    </li>
                  ))}
                </ol>
                <h2 id="s7-lesen-k" className="sc025-mid s7-lesen-k">
                  {seite.lesenK}
                </h2>
                <div className="sc025-cols3 s7-lesen-g">
                  {seite.lesen.map((block, index) => (
                    <div key={block.k}>
                      <span className="sc028-n" aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h3>{block.k}</h3>
                      {block.zeilen.map((zeile) => (
                        <p key={zeile} className="sc025-text">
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
              </div>
            </section>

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
            <section
              className="s7-ch s7-schluss"
              id={seite.schluss.id}
              data-sub-section
              aria-labelledby="s7-end-k"
            >
              <div className="sc025-inner s7-ch-kopf">
                <div className="sc025-head">
                  <span className="sc025-kicker">
                    {fill(seite.ui.kapitelK, { n: '09' })} · {seite.schluss.kurz}
                  </span>
                  <h2 id="s7-end-k" className="sc025-h2">
                    {seite.schluss.frage}
                  </h2>
                </div>
                <h3 className="s7-k3">{seite.schluss.dreiK}</h3>
                <ol className="sc025-cols3 s7-drei">
                  {seite.schluss.drei.map((satz, index) => (
                    <li key={satz}>
                      <span className="sc028-n" aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <p>
                        <Text>{satz}</Text>
                      </p>
                    </li>
                  ))}
                </ol>
                <div className="s7-faden-gross">
                  <Faden t={fadenTexte} gross />
                </div>
              </div>
              <div className="sc025-dark s7-leit-band">
                <div className="sc025-inner">
                  <span className="sc025-kicker">{seite.schluss.leitK}</span>
                  <p className="s7-leit-gross">{seite.leitgedanke}</p>
                </div>
              </div>
              <div className="sc025-inner s7-schritte-s">
                <h3 className="s7-k3">{seite.schluss.schrittK}</h3>
                <p className="sc025-text s7-schritte-lead">{seite.schluss.schrittLead}</p>
                <ol className="sc028-cols s7-schritte">
                  {seite.schluss.schritte.map((schritt, index) => (
                    <li key={schritt.titel}>
                      <span className="sc028-n" aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h4>{schritt.titel}</h4>
                      <p className="sc025-text">
                        <Text>{schritt.text}</Text>
                      </p>
                      <p className="s7-start">
                        <Text>{schritt.start}</Text>
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            <section
              className="sc025-s s7-s s7-wege"
              id="weiter"
              data-sub-section
              aria-labelledby="s7-wege-k"
            >
              <div className="sc025-inner">
                <div className="sc025-head">
                  <h2 id="s7-wege-k" className="sc025-h2">
                    {seite.schluss.wegeK}
                  </h2>
                </div>
                <div className="sc028-cols s7-wege-g">
                  {seite.schluss.wege.map((weg) => (
                    <div key={weg.k}>
                      <h3>{weg.k}</h3>
                      <p className="sc025-text">
                        <Text>{weg.text}</Text>
                      </p>
                      <Link to={weg.href} className="sc025-underlink">
                        <span>{weg.link}</span>
                        <ArrowRight aria-hidden="true" />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section
              className="sc025-s sc025-tint s7-s s7-woerter"
              id="woerter"
              data-sub-section
              aria-labelledby="s7-woerter-k"
            >
              <div className="sc025-inner">
                <div className="sc025-head">
                  <h2 id="s7-woerter-k" className="sc025-h2">
                    {seite.schluss.woerterK}
                  </h2>
                  <p>{seite.schluss.woerterLead}</p>
                </div>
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

            <section
              className="sc025-s s7-s s7-quellen"
              id="quellen"
              data-sub-section
              aria-labelledby="s7-src-k"
            >
              <div className="sc025-inner">
                <div className="sc025-head">
                  <h2 id="s7-src-k" className="sc025-h2">
                    {seite.schluss.quellenK}
                  </h2>
                  <p>{seite.schluss.quellenLead}</p>
                </div>
                <Quellenliste />
                <h3 className="s7-k3">{seite.schluss.hinweiseK}</h3>
                {seite.schluss.hinweise.map((hinweis) => (
                  <p key={hinweis} className="sc025-text">
                    {hinweis}
                  </p>
                ))}
              </div>
            </section>

            {/* Verweise und Schlussaufforderung wie die Artikelvorlage. */}
            <section className="xp-src" data-sub-section>
              <div className="sc025-inner">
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
