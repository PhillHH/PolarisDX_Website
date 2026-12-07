import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { HOME_TARGETS } from './homeTargets'

/**
 * SC-030 (Owner 2026-11-18, „sinnvoll in die Seite einbinden"): Übergang von der Polaris-One-Bühne
 * zur übrigen Startseite. Steht unter dem Filmfeld; Regie-Einblendungen und Filmsteuerung bringen
 * ihn jeweils mit, damit er nicht im Startpaket der Seite liegt. Führt zum Gerät, das heute
 * lieferbar ist. SC-037 (Owner 2026-12-07): nennt den Bestellschluss der Vorbestellung; der Text ist
 * bewusst kurz, damit die Leiste am Handy in die reservierte Höhe unter der Bühne passt (der
 * Liefertermin steht direkt darüber im Preisfeld).
 */
const PolarisOneBridge = () => {
  const { t } = useTranslation('home')
  return (
    <p className="p1s-bridge">
      <span>{t('polaris_one.bridge.note')}</span>
      <Link to={HOME_TARGETS.igloo}>
        {t('polaris_one.bridge.today')}
        <ArrowRight aria-hidden="true" />
      </Link>
    </p>
  )
}

export default PolarisOneBridge
