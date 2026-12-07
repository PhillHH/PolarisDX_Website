import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import PolarisOneStage from './PolarisOneStage'
import { HOME_TARGETS } from './homeTargets'

vi.stubGlobal(
  'IntersectionObserver',
  class {
    observe() {}
    disconnect() {}
  },
)
// Der Klappbereich holt seinen Kopf ins Bild; jsdom kennt kein Scrollen.
vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)

const renderStage = () =>
  render(
    <MemoryRouter>
      <PolarisOneStage />
    </MemoryRouter>,
  )

describe('SC-030 Polaris One Trailer stage', () => {
  it('keeps the complete H1 and offers the pre-order target before the film starts', async () => {
    const { container } = renderStage()
    const headings = screen.getAllByRole('heading', { level: 1 })
    expect(headings).toHaveLength(1)
    expect(headings[0]).toHaveTextContent('hero.title')

    const stage = container.querySelector('[data-home-hero]')
    expect(stage).toHaveAttribute('data-mode', 'gate')
    // SC-037 (Owner 2026-12-07): kein mailto mehr. Ohne JavaScript – und bis das Overlay seinen
    // Öffner meldet – führt der Knopf zum Kontaktformular; danach öffnet er das Popup.
    const action = screen.getByRole('link', { name: /polaris_one\.preorder/ })
    expect(action).toHaveAttribute('data-home-hero-cta')
    expect(action).not.toHaveAttribute('target')
    expect(action).not.toHaveAttribute('data-cta-intent')
    expect(action).toHaveAttribute('href', HOME_TARGETS.contact)
    expect(action).not.toHaveAttribute('aria-haspopup')
    await waitFor(() => expect(action).toHaveAttribute('aria-haspopup', 'dialog'), {
      timeout: 3000,
    })
    expect(action).toHaveAttribute('href', HOME_TARGETS.contact)
    expect(container.querySelector('a[href^="mailto:"]')).toBeNull()

    // Preisfeld in drei Zeilen: Marke mit Liefertermin, „ab 790 €" mit Listenpreis, Klappknopf.
    const gate = container.querySelector('[data-polaris-gate]') as HTMLElement
    expect(within(gate).getByText('polaris_one.price.badge')).toBeInTheDocument()
    for (const key of ['delivery', 'from', 'amount', 'list', 'vat']) {
      expect(gate).toHaveTextContent(`polaris_one.price.${key}`)
    }
    expect(gate).not.toHaveTextContent('polaris_one.price.deposit')
    expect(gate).not.toHaveTextContent('polaris_one.price.label')
  })

  it('does not fetch the film during the first render and shows the poster with priority', () => {
    const { container } = renderStage()
    const video = container.querySelector('video')
    expect(video).toHaveAttribute('preload', 'none')
    expect(video).not.toHaveAttribute('src')
    expect(video).toHaveAttribute('aria-label', 'polaris_one.film_label')
    const poster = container.querySelector('.p1s-frame img')
    expect(poster).toHaveAttribute('alt', '')
    expect(poster).toHaveAttribute('fetchpriority', 'high')
  })

  it('switches to the film with controls and the development note on start', async () => {
    const { container } = renderStage()
    fireEvent.click(screen.getByRole('button', { name: /polaris_one\.start/ }))
    const stage = container.querySelector('[data-home-hero]')
    expect(stage).toHaveAttribute('data-mode', 'play')
    expect(container.querySelector('[data-polaris-gate]')).toBeNull()
    expect(container.querySelector('video')?.getAttribute('src')).toMatch(
      /^\/media\/polaris-one\/polaris-one-(720|1080)\.mp4$/,
    )
    expect(
      await screen.findByRole('slider', { name: 'polaris_one.controls.timeline' }),
    ).toBeVisible()
    expect(screen.getByText('polaris_one.dev_note')).toBeVisible()
    // SC-037: auch in der Filmleiste öffnet „Jetzt vorbestellen" das Popup, kein mailto.
    const order = screen.getByRole('button', { name: /polaris_one\.preorder/ })
    expect(order).toHaveAttribute('aria-haspopup', 'dialog')
    expect(container.querySelector('a[href^="mailto:"]')).toBeNull()
  })
})

describe('SC-037 Polaris One pre-order (Entwurf 1 „Kompakt mit Aufklappen")', () => {
  it('renders an empty, hidden price host right after the stage – outside the light trace', () => {
    const { container } = renderStage()
    const host = container.querySelector('#polaris-one-prices')
    expect(host).not.toBeNull()
    expect(host).toHaveAttribute('hidden')
    expect(host).toHaveAttribute('aria-labelledby', 'polaris-one-prices-title')
    expect(host).not.toHaveAttribute('data-home-section')
    expect(host).not.toHaveClass('sc025-s')
    expect(host).toBeEmptyDOMElement()
    expect(host?.previousElementSibling).toHaveAttribute('id', 'hero')
    // Der Platzhalter für den Klappknopf steht schon im ersten HTML, aber leer.
    expect(container.querySelector('[data-polaris-gate] .p1s-more')).toBeEmptyDOMElement()
  })

  it('puts the toggle into the reserved slot and opens and closes the price table', async () => {
    const { container } = renderStage()
    const host = container.querySelector('#polaris-one-prices') as HTMLElement
    const toggle = await screen.findByRole(
      'button',
      { name: /polaris_one\.price\.toggle/ },
      { timeout: 3000 },
    )
    expect(toggle.closest('.p1s-more')).not.toBeNull()
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveAttribute('aria-controls', 'polaris-one-prices')

    fireEvent.click(toggle)
    const table = await screen.findByRole('table', {}, { timeout: 3000 })
    expect(host).toContainElement(table)
    expect(host).not.toHaveAttribute('hidden')
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    // Kopfzeile plus sieben Stufen.
    expect(within(table).getAllByRole('row')).toHaveLength(8)
    expect(within(host).getByRole('heading', { level: 2 })).toHaveAttribute(
      'id',
      'polaris-one-prices-title',
    )

    fireEvent.click(
      within(host).getByRole('button', { name: /polaris_one_preorder\.prices\.close/ }),
    )
    expect(toggle).toHaveFocus()
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await waitFor(() => expect(host).toHaveAttribute('hidden'), { timeout: 2000 })
  })

  it('opens the pre-order dialog from the stage button instead of a mail program', async () => {
    renderStage()
    const action = screen.getByRole('link', { name: /polaris_one\.preorder/ })
    await waitFor(() => expect(action).toHaveAttribute('aria-haspopup', 'dialog'), {
      timeout: 3000,
    })

    fireEvent.click(action)
    const dialog = await screen.findByRole('dialog', {}, { timeout: 3000 })
    expect(dialog).toHaveAccessibleName('polaris_one_preorder.dialog.title')
    expect(within(dialog).getAllByRole('radio')).toHaveLength(7)

    fireEvent.click(
      within(dialog).getByRole('button', { name: 'polaris_one_preorder.dialog.close' }),
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })
})
