'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/ds-index'
import { displayStoredAllCaps } from '@/lib/scan/copy-display'
import { CONSENT_NOTICE_MS, consentNoticeText, SCAN_CONSENT_ISLAND_HEADING } from '@/lib/scan/visitor-session'
import { submitVisitorScanPhoto } from '@/lib/scan/visitor-submit'
import { useScanSession } from './ScanSessionProvider'

export default function ScanConsentIsland() {
  const router = useRouter()
  const { session, islandActive, goToFreshScan, clearSession, markConsentAnswered, patchSession } = useScanSession()
  const answeredNow = Boolean(session?.consentAnswered)

  // The notice goes away on its own. This runs wherever the visitor is, so leaving the page
  // does not bring it back later.
  useEffect(() => {
    if (!answeredNow) return undefined
    const timer = setTimeout(clearSession, CONSENT_NOTICE_MS)
    return () => clearTimeout(timer)
  }, [answeredNow, clearSession])

  if (!islandActive || !session) return null

  const busy = session.submitPhase === 'sending'
  const answered = session.consentAnswered

  async function onYes() {
    if (!session) return
    patchSession({ submitPhase: 'sending', submitMessage: 'Sending' })
    const result = await submitVisitorScanPhoto(
      session.file,
      session.verdict,
      session.topGuess,
      session.correction,
    )
    const phase =
      result.outcome === 'inserted' ? 'sent' : result.outcome === 'duplicate' ? 'duplicate' : 'error'
    markConsentAnswered(phase, result.message)
  }

  function onNo() {
    markConsentAnswered('idle', 'Nothing was stored.')
  }

  function scanAnother() {
    goToFreshScan()
    router.push('/scan')
  }

  if (answered) {
    return (
      <div className="scan-consent-island is-compact font-ds-sans" role="region" aria-label="Scanner follow-up">
        <p className="scan-consent-island-status text-ds-body text-ds-ink" role="status">
          {consentNoticeText(session.submitPhase, session.submitMessage)}
        </p>
        <Button
          type="button"
          variant="primary"
          size="sm"
          className="scan-consent-island-primary"
          onClick={scanAnother}
        >
          Scan another
        </Button>
      </div>
    )
  }

  return (
    <div className="scan-consent-island font-ds-sans" role="region" aria-label="Scan consent">
      <h2 className="scan-consent-island-heading text-ds-h2 font-semibold tracking-tight text-ds-ink">
        {displayStoredAllCaps(SCAN_CONSENT_ISLAND_HEADING)}
      </h2>
      <div className="scan-consent-island-actions">
        <Button
          type="button"
          variant="primary"
          fullWidth
          disabled={busy || (session.verdict === 'wrong' && !session.correction)}
          onClick={() => void onYes()}
        >
          Yes
        </Button>
        <Button type="button" variant="secondary" fullWidth disabled={busy} onClick={onNo}>
          No
        </Button>
      </div>
      <button type="button" className="scan-consent-island-quiet" disabled={busy} onClick={scanAnother}>
        Scan another
      </button>
      {session.submitMessage && session.submitPhase !== 'idle' ? (
        <p className="scan-consent-island-status text-ds-body text-ds-muted" role="status">
          {session.submitMessage}
        </p>
      ) : null}
    </div>
  )
}