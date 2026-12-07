import { useEffect, useRef } from 'react'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { normalizeLanguage } from '../../i18n'
import { formatCurrency } from '../../lib/localeFormat'
import { prefersReducedMotion } from './motion'
import { PREORDER_TIERS } from './polarisOneOrder'
// Das Blatt gehört zum nachgeladenen Klappbereich und kommt als eigene Datei mit ihm.
import './polarisOnePrices.css'

type Props = {
  /** Klappzustand aus dem Overlay (`aria-expanded` des Klappknopfs). */
  open: boolean
  /** Öffnet das Vorbestell-Popup (`section: 'prices'`). */
  onOrder: () => void
  /** Schließt den Bereich; das Overlay gibt den Fokus an den Klappknopf zurück. */
  onClose: () => void
  /** Holt das Popup vorab, sobald der Knopf berührt oder fokussiert wird. */
  onPrefetchOrder?: () => void
}

/** Abstand zum oberen Rand: Höhe der fest stehenden Kopfzeile plus Luft. */
const topOffset = () => {
  const bar = document.querySelector('header.fixed') ?? document.querySelector('header')
  return Math.round((bar?.getBoundingClientRect().height ?? 84) + 24)
}

/**
 * SC-037 (Owner 2026-12-07, Entwurf 1 „Kompakt mit Aufklappen"): die ganze Vorverkaufs-Preisliste
 * direkt unter der Bühne. Wird erst beim ersten Aufklappen geladen und vom Overlay in die leere
 * Hülle `#polaris-one-prices` gesetzt. Echte Tabelle mit Caption und `th scope` im Design der
 * Owner-Preisliste, daneben „Auf einen Blick" mit dem Weg ins Popup.
 *
 * Die Höhe bewegt sich über eine Klasse (`grid-template-rows` 0fr → 1fr), nie über ein
 * `style`-Attribut; bei „Bewegung reduzieren" geht es sofort. Beim Öffnen rückt der Kopf ins Bild und
 * der Fokus geht an die Überschrift; die Hülle bleibt `hidden`, solange der Bereich zu ist.
 */
const PolarisOnePrices = ({ open, onOrder, onClose, onPrefetchOrder }: Props) => {
  const { t, i18n } = useTranslation('products')
  const language = normalizeLanguage(i18n.resolvedLanguage ?? i18n.language)
  const eur = (value: number) => formatCurrency(value, language)
  const foldRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const fold = foldRef.current
    const host = fold?.parentElement
    if (!fold || !host) return undefined
    const reduced = prefersReducedMotion()
    if (open) {
      host.hidden = false
      fold.inert = false
      void fold.offsetHeight // Startwert festhalten, damit die Bewegung beginnt
      fold.classList.add('is-open')
      titleRef.current?.focus({ preventScroll: true })
      const head = headRef.current ?? host
      window.scrollTo({
        top: Math.max(0, head.getBoundingClientRect().top + window.scrollY - topOffset()),
        behavior: reduced ? 'auto' : 'smooth',
      })
      return undefined
    }
    if (!fold.classList.contains('is-open')) return undefined
    fold.inert = true // während der Bewegung nicht mehr erreichbar
    fold.classList.remove('is-open')
    const hide = () => {
      host.hidden = true
    }
    if (reduced) {
      hide()
      return undefined
    }
    const timer = window.setTimeout(hide, 700) // falls transitionend ausbleibt
    const onEnd = (event: TransitionEvent) => {
      if (event.target !== fold) return
      window.clearTimeout(timer)
      hide()
    }
    fold.addEventListener('transitionend', onEnd)
    return () => {
      window.clearTimeout(timer)
      fold.removeEventListener('transitionend', onEnd)
    }
  }, [open])

  return (
    <div ref={foldRef} className="p1p-fold">
      <div className="p1p-clip">
        <div className="p1p-pad">
          <div className="sc025-inner">
            <div ref={headRef} className="sc025-head p1p-head">
              <span className="sc025-kicker">{t('polaris_one_preorder.prices.kicker')}</span>
              <h2
                id="polaris-one-prices-title"
                ref={titleRef}
                tabIndex={-1}
                className="sc025-h2 p1p-title"
              >
                {t('polaris_one_preorder.prices.title')}
              </h2>
              <p>{t('polaris_one_preorder.prices.lead')}</p>
            </div>
            <div className="p1p-grid">
              <div className="p1p-table">
                <p className="p1p-table-title">
                  <span>{t('polaris_one_preorder.prices.table_no')}</span>
                  <span>{t('polaris_one_preorder.prices.table_title')}</span>
                </p>
                <table>
                  <caption className="sr-only">{t('polaris_one_preorder.prices.caption')}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{t('polaris_one_preorder.prices.col_deposit')}</th>
                      <th scope="col">{t('polaris_one_preorder.prices.col_delivery')}</th>
                      <th scope="col">{t('polaris_one_preorder.prices.col_total')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PREORDER_TIERS.map((tier) => (
                      <tr key={tier.id} className={tier.mark ? `is-${tier.mark}` : undefined}>
                        <th scope="row">
                          <span className="p1p-amount">
                            {tier.deposit
                              ? eur(tier.deposit)
                              : t('polaris_one_preorder.prices.no_deposit')}
                          </span>
                          {tier.mark === 'list' && (
                            <span className="p1p-mark is-list">
                              {t('polaris_one_preorder.prices.mark_list')}
                            </span>
                          )}
                          {tier.mark === 'prepay' && (
                            <span className="p1p-mark is-prepay">
                              {t('polaris_one_preorder.prices.mark_prepay')}
                            </span>
                          )}
                        </th>
                        <td>
                          {tier.onDelivery ? (
                            eur(tier.onDelivery)
                          ) : (
                            <>
                              <span aria-hidden="true">–</span>
                              <span className="sr-only">
                                {t('polaris_one_preorder.prices.nothing_due')}
                              </span>
                            </>
                          )}
                        </td>
                        <td className="p1p-total">{eur(tier.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="p1p-footnote">{t('polaris_one_preorder.prices.footnote')}</p>
              </div>
              <div className="p1p-glance">
                <h3 className="sc025-kicker p1p-glance-title">
                  {t('polaris_one_preorder.prices.glance_title')}
                </h3>
                <ul className="p1p-list">
                  <li>{t('polaris_one_preorder.prices.glance_until')}</li>
                  <li>{t('polaris_one_preorder.prices.glance_delivery')}</li>
                  <li>{t('polaris_one_preorder.prices.glance_vat')}</li>
                </ul>
                <button
                  type="button"
                  className="sc025-button p1p-order"
                  aria-haspopup="dialog"
                  onClick={onOrder}
                  onPointerEnter={onPrefetchOrder}
                  onFocus={onPrefetchOrder}
                >
                  <span>{t('polaris_one_preorder.prices.order')}</span>
                  <ArrowRight aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="p1p-foot">
              <button
                type="button"
                className="p1p-close"
                aria-controls="polaris-one-prices"
                onClick={onClose}
              >
                <span>{t('polaris_one_preorder.prices.close')}</span>
                <ChevronDown aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PolarisOnePrices
