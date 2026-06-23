'use client'
import { useEffect, useRef } from 'react'
import { ADSENSE_PUBLISHER_ID, ADSENSE_SLOT_TASKS, ADSENSE_SLOT_LANDING, ADSENSE_SLOT_DASHBOARD, ADSTERRA_KEY, MONETAG_ZONE_ID } from '@/lib/constants'

/**
 * REAL AD NETWORK BANNER
 *
 * Set your keys in .env.local (see .env.local.example).
 * Priority: Google AdSense → Adsterra → Monetag → placeholder
 *
 * HOW YOU GET PAID:
 *  - Ad networks pay YOU (the site owner) based on impressions + clicks.
 *  - AdSense: monthly on ~21st, min $100 payout.
 *  - Adsterra / Monetag: weekly or bi-weekly, lower thresholds, support
 *    Nigerian bank via Payoneer or wire. These are easier to get approved.
 *  - Money comes directly from the ad network to your bank — not from users.
 */

const SLOT_MAP = {
  'landing-top':  ADSENSE_SLOT_LANDING,
  'tasks-page':   ADSENSE_SLOT_TASKS,
  default:        ADSENSE_SLOT_DASHBOARD,
}

export default function AdBanner({ slot = 'default', format = 'auto' }) {
  const ref = useRef(null)
  const loaded = useRef(false)

  useEffect(() => {
    if (loaded.current || !ref.current) return
    loaded.current = true

    // ── 1. Google AdSense (preferred — highest CPM) ─────────────────────────
    if (ADSENSE_PUBLISHER_ID && ADSENSE_PUBLISHER_ID !== 'ca-pub-XXXXXXXXXXXXXXXX') {
      const adSlot = SLOT_MAP[slot] || SLOT_MAP.default
      // Inject <ins> tag
      const ins = document.createElement('ins')
      ins.className = 'adsbygoogle'
      ins.style.display = 'block'
      ins.setAttribute('data-ad-client', ADSENSE_PUBLISHER_ID)
      ins.setAttribute('data-ad-slot', adSlot)
      ins.setAttribute('data-ad-format', format)
      ins.setAttribute('data-full-width-responsive', 'true')
      ref.current.appendChild(ins)

      // Load script once
      if (!document.querySelector('script[src*="adsbygoogle"]')) {
        const script = document.createElement('script')
        script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_PUBLISHER_ID}`
        script.async = true
        script.crossOrigin = 'anonymous'
        document.head.appendChild(script)
        script.onload = () => {
          try { (window.adsbygoogle = window.adsbygoogle || []).push({}) } catch (_) {}
        }
      } else {
        try { (window.adsbygoogle = window.adsbygoogle || []).push({}) } catch (_) {}
      }
      return
    }

    // ── 2. Adsterra (great for Nigerian traffic, easy approval) ─────────────
    if (ADSTERRA_KEY && ADSTERRA_KEY !== 'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX') {
      // Adsterra gives you a script snippet — paste it here via innerHTML:
      ref.current.innerHTML = `
        <script type="text/javascript">
          atOptions = {
            'key' : '${ADSTERRA_KEY}',
            'format' : 'iframe',
            'height' : 90,
            'width' : 728,
            'params' : {}
          };
        </script>
        <script type="text/javascript" src="//www.highperformanceformat.com/${ADSTERRA_KEY}/invoke.js"></script>
      `
      return
    }

    // ── 3. Monetag (good CPM for Africa/Nigeria) ─────────────────────────────
    if (MONETAG_ZONE_ID && MONETAG_ZONE_ID !== '1234567') {
      const script = document.createElement('script')
      script.src = `https://oppousugunc.com/${MONETAG_ZONE_ID}/invoke.js`
      script.async = true
      ref.current.appendChild(script)
      return
    }

    // ── 4. Placeholder (shown when no ad keys are configured) ────────────────
    // This is just a visual placeholder. Configure your ad network in .env.local
  }, [slot, format])

  const isConfigured = (ADSENSE_PUBLISHER_ID && ADSENSE_PUBLISHER_ID !== 'ca-pub-XXXXXXXXXXXXXXXX')
    || (ADSTERRA_KEY && ADSTERRA_KEY !== 'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX')
    || (MONETAG_ZONE_ID && MONETAG_ZONE_ID !== '1234567')

  return (
    <div
      ref={ref}
      className="rounded-xl flex items-center justify-center text-xs w-full"
      style={{
        background: '#1A1A26',
        border: '1px dashed rgba(212,160,23,0.25)',
        minHeight: 90,
        color: '#9090A8',
      }}
    >
      {!isConfigured && (
        <span style={{ padding: '0 1rem', textAlign: 'center', lineHeight: 1.6 }}>
          Ad Slot ({slot})<br />
          <span style={{ color: '#D4A017', fontSize: '0.65rem' }}>
            Add NEXT_PUBLIC_ADSENSE_PUBLISHER_ID to .env.local to show real ads
          </span>
        </span>
      )}
    </div>
  )
}
