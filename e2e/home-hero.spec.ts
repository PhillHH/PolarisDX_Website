import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test } from '@playwright/test'
import { SUPPORTED_LANGUAGES } from '../src/i18n'

type HomeResource = {
  hero: { title: string }
  polaris_one: {
    name: string
    start: string
    preorder: string
    dev_note: string
    cuts: string[]
    chapters: Array<{ label: string; title: string; text: string }>
    log: Array<{ title: string; text: string }>
    price: { badge: string; delivery: string; amount: string; list: string; toggle: string }
    controls: { timeline: string }
  }
}
type ProductsResource = {
  polaris_one_preorder: {
    prices: { title: string; close: string }
    dialog: { title: string; close: string }
  }
}
const read = <T>(locale: string, namespace: string): T => {
  const path = resolve(process.cwd(), `public/locales/${locale}/${namespace}.json`)
  return JSON.parse(readFileSync(path, 'utf8')) as T
}
const resources = Object.fromEntries(
  SUPPORTED_LANGUAGES.map((locale) => [locale, read<HomeResource>(locale, 'home')]),
) as Record<(typeof SUPPORTED_LANGUAGES)[number], HomeResource>
const preorder = read<ProductsResource>('de', 'products').polaris_one_preorder

for (const locale of SUPPORTED_LANGUAGES) {
  test(`SC-030 ${locale} Polaris One stage keeps the full H1, price and pre-order target`, async ({
    page,
  }) => {
    const response = await page.goto(`/${locale}/`)
    expect(response?.status()).toBe(200)
    const stage = page.locator('[data-home-hero]')
    await expect(stage).toBeVisible()
    await expect(stage).toHaveAttribute('data-mode', 'gate')
    const h1 = stage.getByRole('heading', { level: 1 })
    await expect(h1).toHaveCount(1)
    await expect(h1).toHaveText(resources[locale].hero.title)
    const copy = resources[locale].polaris_one
    expect(copy.cuts).toHaveLength(5)
    expect(copy.chapters).toHaveLength(5)
    expect(copy.log).toHaveLength(7)
    const gate = stage.locator('[data-polaris-gate]')
    await expect(gate).toContainText(copy.name)
    // SC-037 (Owner 2026-12-07): Vorbestellung mit Liefertermin, „ab 790 €" und Listenpreis.
    await expect(gate).toContainText(copy.price.badge)
    await expect(gate).toContainText(copy.price.delivery)
    await expect(gate).toContainText(copy.price.amount)
    await expect(gate).toContainText(copy.price.list)

    const action = gate.getByRole('link', { name: copy.preorder })
    await expect(action).toBeVisible()
    // Kein mailto mehr: ohne Skript führt der Knopf zum Kontaktformular, mit Skript öffnet er
    // das Popup.
    await expect(action).toHaveAttribute('href', `/${locale}/contact`)
    await expect(action).toHaveAttribute('aria-haspopup', 'dialog')
    await expect(action).toHaveAttribute('data-home-hero-cta')
    await expect(action).not.toHaveAttribute('data-cta-intent')
    await expect(page.locator('#home-page a[href^="mailto:"]')).toHaveCount(0)
    await expect(gate.getByRole('button', { name: copy.price.toggle })).toHaveAttribute(
      'aria-controls',
      'polaris-one-prices',
    )
    await expect(stage.locator('.p1s-ticks button')).toHaveCount(5)
  })
}

test('SC-037 the price toggle opens the seven pre-sale tiers below the stage', async ({ page }) => {
  await page.goto('/de/', { waitUntil: 'load' })
  const toggle = page.getByRole('button', { name: resources.de.polaris_one.price.toggle })
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  const prices = page.locator('#polaris-one-prices')
  await expect(prices).toBeHidden()

  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(prices).toBeVisible()
  await expect(prices.getByRole('heading', { level: 2 })).toHaveText(preorder.prices.title)
  await expect(prices.locator('tbody tr')).toHaveCount(7)
  // Der Bereich liegt direkt unter der Bühne, nicht in ihr.
  expect(await prices.evaluate((section) => section.previousElementSibling?.id ?? '')).toBe('hero')

  await prices.getByRole('button', { name: preorder.prices.close }).click()
  await expect(toggle).toBeFocused()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(prices).toBeHidden()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('SC-037 pre-order opens a dialog on the page, not a mail program', async ({ page }) => {
  await page.goto('/de/', { waitUntil: 'load' })
  const gate = page.locator('[data-polaris-gate]')
  const action = gate.getByRole('link', { name: resources.de.polaris_one.preorder })
  await expect(action).toHaveAttribute('aria-haspopup', 'dialog')

  await action.click()
  const dialog = page.getByRole('dialog', { name: preorder.dialog.title })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('radio')).toHaveCount(7)
  expect(new URL(page.url()).pathname).toBe('/de/')

  await dialog.getByRole('button', { name: preorder.dialog.close }).click()
  await expect(dialog).toBeHidden()
  await expect(action).toBeFocused()
})

test('SC-030 the film is fetched after load, starts on request and shows its controls', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/de/', { waitUntil: 'load' })
  const stage = page.locator('[data-home-hero]')
  await expect(stage).toHaveAttribute('data-animation-ready', 'true')
  const video = stage.locator('video')
  await expect(video).toHaveAttribute(
    'src',
    /\/media\/polaris-one\/polaris-one-trailer-(480|720)\.mp4$/,
  )
  await stage.getByRole('button', { name: resources.de.polaris_one.start, exact: true }).click()
  await expect(stage).toHaveAttribute('data-mode', 'play')
  await expect(video).toHaveAttribute('src', /\/media\/polaris-one\/polaris-one-(720|1080)\.mp4$/)
  await expect(stage.locator('[data-polaris-gate]')).toBeHidden()
  await expect(
    stage.getByRole('slider', { name: resources.de.polaris_one.controls.timeline }),
  ).toBeVisible()
  await expect(stage.getByText(resources.de.polaris_one.dev_note)).toBeVisible()
  await expect
    .poll(() => video.evaluate((film: HTMLVideoElement) => film.currentTime))
    .toBeGreaterThan(0.5)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('SC-030 without motion the film is not fetched until the visitor starts it', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/de/', { waitUntil: 'networkidle' })
  const stage = page.locator('[data-home-hero]')
  const video = stage.locator('video')
  expect(await video.getAttribute('src')).toBeNull()
  await expect(stage.locator('.p1s-frame img')).toBeVisible()
  await expect(page.locator('.sc025-trace')).toHaveAttribute('aria-hidden', 'true')
  await stage.getByRole('button', { name: resources.de.polaris_one.start, exact: true }).click()
  await expect(video).toHaveAttribute('src', /polaris-one-(720|1080)\.mp4$/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
