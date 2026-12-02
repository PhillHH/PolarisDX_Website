import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'

import { expect, test, type Page } from '@playwright/test'

import { articles } from '../src/data/articles'
import { events } from '../src/data/events'
import { EXPLAINER_READ_MINUTES } from '../src/content/articles/was-ist-epigenetik'

/**
 * SC-031/SC-035: der Artikel „Was ist Epigenetik?" — seit SC-035 (Owner 2026-12-02) Fassung 3
 * „Lernerlebnis": Kopf mit frühem Einstieg, neun Kapitel, Exponate mit selbstlaufender Vorführung,
 * Wörter und Quellen am Text. Geprüft wird dasselbe wie bei der gemeinsamen Artikelvorlage
 * (e2e/articles-template.spec.ts): wahre Kopfdaten, eine Überschrift, Verweise, Schema — dazu die
 * Kapitel, die Exponate, Karten beim Zeigen, der Sprung ins Labor und die Quellenliste.
 */
const require = createRequire(import.meta.url)
const axePath = require.resolve('axe-core/axe.min.js')
const locales = ['de', 'en', 'pl', 'fr', 'it', 'es', 'pt', 'da', 'nl', 'cs'] as const
type Locale = (typeof locales)[number]

const found = articles.find(({ id }) => id === 'what_is_epigenetics')
if (!found) throw new Error('what_is_epigenetics: published article inventory entry missing')
const article = found
const sources = JSON.parse(
  readFileSync(`src/content/articles/${article.slug}/quellen.json`, 'utf8'),
) as Array<{ id: string; url: string }>

type ExplainerDocument = {
  seite: {
    kapitel: Array<{ id: string; frage: string }>
    schluss: { id: string; frage: string }
  }
  haken: { wahl: Array<{ text: string; ziel: string; faktor?: string }> }
  labor: { faktoren: Array<{ id: string; knopf: string }> }
  ui: { play: string; pause: string }
}
const documentFor = (locale: Locale) =>
  JSON.parse(
    readFileSync(`src/content/articles/${article.slug}/${locale}.json`, 'utf8'),
  ) as ExplainerDocument
const metadataFor = (locale: Locale) =>
  (
    JSON.parse(readFileSync(`public/locales/${locale}/articles.json`, 'utf8')) as Record<
      string,
      { title: string; excerpt: string }
    >
  )[article.id]
const commonFor = (locale: Locale) =>
  JSON.parse(readFileSync(`public/locales/${locale}/common.json`, 'utf8')) as {
    nav: { cta_quote: string }
    a11y: { breadcrumb: string }
  }

const EVENT_IDS = events.map(({ id }) => id)
const CLEAR_PAGE = (ids: string[]) => {
  for (const id of ids) sessionStorage.setItem(`polaris-event-popup:${id}`, '1')
  localStorage.setItem(
    'cookie-consent',
    JSON.stringify({
      version: 2,
      decidedAt: '2026-10-16T00:00:00.000Z',
      analytics: false,
      marketing: false,
    }),
  )
}
const open = async (page: Page, locale: Locale = 'de') => {
  await page.addInitScript(CLEAR_PAGE, EVENT_IDS)
  const response = await page.goto(`/${locale}/articles/${article.slug}`)
  expect(response?.status()).toBe(200)
  await expect(page.locator('article[data-article-template]')).toBeVisible()
}

test('SC-035 renders the article truth-safe in all ten locales', async ({ page, request }) => {
  test.setTimeout(240_000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(String(error)))
  page.on('console', (message) => {
    if (message.type() === 'error' && !/favicon|ERR_/u.test(message.text()))
      errors.push(message.text())
  })

  for (const locale of locales) {
    const content = documentFor(locale)
    const metadata = metadataFor(locale)
    const url = `/${locale}/articles/${article.slug}`
    const response = await page.goto(url)
    expect(response?.status(), url).toBe(200)
    await expect(page.locator('html')).toHaveAttribute('lang', locale)

    const template = page.locator(`article[data-article-template="${article.slug}"]`)
    await expect(template).toHaveCount(1)
    await expect(template.locator('h1')).toHaveCount(1)
    await expect(template.locator('h1')).toHaveText(metadata.title)
    await expect(template.locator('time')).toHaveAttribute('datetime', article.datePublished)
    await expect(template).toContainText(article.author)
    await expect(template.locator('[data-reading-minutes]')).toHaveAttribute(
      'data-reading-minutes',
      String(EXPLAINER_READ_MINUTES),
    )

    // Keine offenen Marken, Platzhalter oder Redaktionsnotizen im sichtbaren Text.
    const text = await template.innerText()
    expect(text, locale).not.toMatch(
      /\[\[|\]\]|\{\{|\}\}|\[(Vorname|Name|Datum)|noch zu bestätigen/u,
    )

    const headingLevels = await template
      .locator('h1, h2, h3')
      .evaluateAll((nodes) => nodes.map((node) => Number(node.tagName.slice(1))))
    expect(headingLevels[0]).toBe(1)
    for (let heading = 1; heading < headingLevels.length; heading += 1) {
      expect(headingLevels[heading] - headingLevels[heading - 1], locale).toBeLessThanOrEqual(1)
    }

    const common = commonFor(locale)
    const breadcrumb = template.locator(`nav[aria-label="${common.a11y.breadcrumb}"]`)
    await expect(breadcrumb.locator(`a[href="/${locale}"]`)).toHaveCount(1)
    await expect(breadcrumb.locator(`a[href="/${locale}/articles"]`)).toHaveCount(1)
    await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(metadata.title)

    // Acht Kapitel mit Frage als Überschrift; 2–8 mit mindestens einem Exponat, dazu der Schluss.
    const chapters = template.locator('[data-kapitel]')
    await expect(chapters).toHaveCount(content.seite.kapitel.length)
    for (const [index, chapter] of content.seite.kapitel.entries()) {
      await expect(chapters.nth(index).locator('h2').first()).toHaveText(chapter.frage)
      if (index > 0)
        expect(
          await chapters.nth(index).locator('[data-explainer-widget]').count(),
          `${locale}: chapter ${index + 1} exhibit`,
        ).toBeGreaterThan(0)
    }
    await expect(template.locator(`#${content.seite.schluss.id} h2`)).toHaveText(
      content.seite.schluss.frage,
    )

    // Jede Sprungmarke der Seite hat ihr Ziel.
    const anchors = await template
      .locator('a[href^="#"]')
      .evaluateAll((links) =>
        links
          .map((link) => link.getAttribute('href')!)
          .filter((href) => href.length > 1 && !document.getElementById(href.slice(1))),
      )
    expect(anchors, locale).toEqual([])

    // Quellenliste: jede Studie der Seite einmal, mit Link zur Studie.
    const listed = template.locator('#quellen li')
    await expect(listed).toHaveCount(sources.length)
    await expect(template.locator(`#quellen a[href="${sources[0].url}"]`).first()).toBeVisible()

    const serviceTargets = await template
      .locator('a[href*="/diagnostics/"]')
      .evaluateAll((links) =>
        links.map((link) => (link as HTMLAnchorElement).getAttribute('href')!),
      )
    expect(serviceTargets.length).toBe(article.relatedServiceIds?.length)
    expect(await template.locator(`a[href="/${locale}/epigenetics"]`).count()).toBeGreaterThan(0)
    const quote = template.locator(`a[href="/${locale}/contact?intent=quote#kontaktformular"]`)
    await expect(quote).toHaveText(common.nav.cta_quote)

    const internalTargets = await template
      .locator('a[href^="/"]')
      .evaluateAll((links) =>
        links
          .map((link) => (link as HTMLAnchorElement).getAttribute('href')!.split('#')[0])
          .filter(Boolean),
      )
    expect(internalTargets.some((target) => target.includes('/articles/'))).toBe(true)
    for (const target of new Set(internalTargets)) {
      const internal = await request.get(target, { maxRedirects: 0 })
      expect(internal.status(), target).toBe(200)
      expect(internal.headers().location).toBeUndefined()
    }

    const articleSchemas = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((scripts) =>
        scripts
          .flatMap((script) => {
            const parsed = JSON.parse(script.textContent || '{}')
            return Array.isArray(parsed) ? parsed : [parsed]
          })
          .filter((schema) => schema['@type'] === 'Article'),
      )
    expect(articleSchemas).toHaveLength(1)
    expect(articleSchemas[0]).toMatchObject({
      headline: metadata.title,
      description: metadata.excerpt,
      author: { name: article.author },
      inLanguage: locale,
    })
    expect(articleSchemas[0].datePublished).toBe(article.datePublished)
    expect(articleSchemas[0]).not.toHaveProperty('reviewedBy')
    expect(articleSchemas[0]).not.toHaveProperty('image')
    await expect(template.locator('img')).toHaveCount(0)
  }
  expect(errors).toEqual([])
})

test('SC-035 an exhibit shows itself step by step and yields to the hand', async ({ page }) => {
  test.setTimeout(60_000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1280, height: 900 })
  await open(page)
  const content = documentFor('de')
  const methyl = page.locator('[data-explainer-widget="methyl3"]')
  // Die Vorführung startet, sobald ihr Bild (Filmleiste und Bühne) ruhig im Blick steht.
  await methyl.locator('.b6-play').evaluate((node) => node.scrollIntoView({ block: 'center' }))
  await expect(methyl).toHaveAttribute('data-film', 'play', { timeout: 8000 })
  await expect(methyl).toHaveAttribute('data-film-at', '1', { timeout: 20000 })
  await methyl.getByRole('button', { name: content.ui.pause }).first().click()
  await expect(methyl).toHaveAttribute('data-film', 'pause')
  // Wer etwas auf der Bühne anfasst, übernimmt: die Vorführung hält an und startet nicht neu.
  await methyl.locator('.b6-stage button').first().click()
  await expect(methyl).toHaveAttribute('data-film', 'free')
  await page.waitForTimeout(2000)
  await expect(methyl).toHaveAttribute('data-film', 'free')
})

test('SC-035 with reduced motion nothing starts by itself', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1280, height: 900 })
  await open(page)
  const labor = page.locator('[data-explainer-widget="labor"]')
  await labor.locator('.b6-play').evaluate((node) => node.scrollIntoView({ block: 'center' }))
  await page.waitForTimeout(3000)
  await expect(labor).toHaveAttribute('data-film', 'wait')
})

test('SC-035 pointing at an underlined word shows its explanation', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await open(page)
  const word = page.locator('.s6-answer .s6-kt-w:visible, .s7 p .s6-kt-w:visible').first()
  await word.scrollIntoViewIfNeeded()
  await word.hover()
  await expect(page.locator('.s6-kt-c:visible')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(page.locator('.s6-kt-c:visible')).toHaveCount(0)
})

test('SC-035 the early entry jumps into the lab with the factor selected', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await open(page)
  const content = documentFor('de')
  const choice = content.haken.wahl.find((wahl) => wahl.faktor && wahl.faktor !== 'stress')
  if (!choice?.faktor) throw new Error('haken: no lab factor')
  const factor = content.labor.faktoren.find((faktor) => faktor.id === choice.faktor)
  await page.locator('.s7-haken a', { hasText: choice.text }).click()
  const labor = page.locator('[data-explainer-widget="labor"]')
  await expect(labor).toBeInViewport({ timeout: 5000 })
  if (factor)
    await expect(
      labor.locator('button[role="radio"][aria-checked="true"]', { hasText: factor.knopf }).first(),
    ).toBeVisible()
})

for (const [width, locale] of [
  [390, 'cs'],
  [768, 'pl'],
  [1440, 'fr'],
] as const) {
  test(`SC-035 article is responsive and Axe-clean at ${width}px in ${locale}`, async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await page.setViewportSize({ width, height: 1000 })
    await open(page, locale)
    const overflow = await page.evaluate(
      () => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(1)

    // Kein Exponat ragt seitlich aus dem Bild.
    const outside = await page.evaluate(
      () =>
        [...document.querySelectorAll('[data-explainer-widget]')]
          .map((node) => node.getBoundingClientRect())
          .filter((box) => box.left < -1 || box.right > innerWidth + 1).length,
    )
    expect(outside).toBe(0)

    await page.addScriptTag({ path: axePath })
    const seriousOrCritical = await page.evaluate(async () => {
      const result = await (
        window as Window & {
          axe: {
            run: (
              context: string,
              options: Record<string, unknown>,
            ) => Promise<{
              violations: Array<{
                id: string
                impact: string | null
                nodes: Array<{ target: string[]; failureSummary?: string }>
              }>
            }>
          }
        }
      ).axe.run('main', {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
      })
      return result.violations
        .filter(({ impact }) => impact === 'serious' || impact === 'critical')
        .map(
          ({ id, nodes }) =>
            `${id}: ${nodes.map((node) => `${node.target.join(' ')} ${node.failureSummary ?? ''}`).join(' | ')}`,
        )
    })
    expect(seriousOrCritical).toEqual([])
  })
}

test('SC-035 loads only its own article and language and stays pre-consent clean', async ({
  page,
}) => {
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await page.goto(`/de/articles/${article.slug}`)
  await expect(page.locator('article[data-article-template]')).toBeVisible()

  expect(requests.filter((url) => /google-analytics|googletagmanager/u.test(url))).toEqual([])
  expect(requests.filter((url) => /\/locales\/(?!de\/|en\/)/u.test(url))).toEqual([])
  for (const sibling of articles.filter(({ id }) => id !== article.id)) {
    expect(
      requests.some((url) => url.includes(sibling.slug)),
      sibling.slug,
    ).toBe(false)
  }
})
