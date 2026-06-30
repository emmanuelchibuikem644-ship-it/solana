'use client'
import { useEffect, useRef } from 'react'
import {
  ADSENSE_PUBLISHER_ID, ADSENSE_SLOT_TASKS, ADSENSE_SLOT_LANDING, ADSENSE_SLOT_DASHBOARD,
  ADSTERRA_KEY, ADSTERRA_VIDEO_KEY, MONETAG_ZONE_ID,
} from '@/lib/constants'

/**
 * REAL AD NETWORK BANNER
 *
 * Set your keys in .env.local (see .env.local.example).
 * Two Adsterra ad unit types are supported via the `type` prop:
 *   - type="banner" (default) -- standard Banner unit, uses NEXT_PUBLIC_ADSTERRA_KEY
 *   - type="video"            -- Adsterra doesn't offer a Video format on
 *                                 every account; when unavailable, this
 *                                 slot uses a NATIVE BANNER instead (closest
 *                                 substitute -- blends into the page rather
 *                                 than looking like an obvious ad box).
 *                                 Uses NEXT_PUBLIC_ADSTERRA_VIDEO_KEY.
 *
 * Priority for type="banner": Google AdSense → Adsterra banner → Monetag → placeholder
 * For type="video": Adsterra Native Banner key only (AdSense/Monetag don't apply here)
 *
 * HOW YOU GET PAID:
 *  - Ad networks pay YOU (the site owner) based on impressions + clicks.
 *  - AdSense: monthly on ~21st, min $100 payout.
 *  - Adsterra / Monetag: weekly or bi-weekly, lower thresholds, support
 *    Nigerian bank via Payoneer or wire. These are easier to get approved.
 *  - Money comes directly from the ad network to your bank — not from users.
 *  - To set up payout: in your ad network's dashboard, go to Payment/
 *    Settings, choose your payout method (bank wire, Payoneer, etc.), and
 *    enter your real bank account or Payoneer details. Each network pays
 *    automatically once you hit their minimum threshold — you don't need
 *    to request it manually each time.
 */

const SLOT_MAP = {
  'landing-top':  ADSENSE_SLOT_LANDING,
  'tasks-page':   ADSENSE_SLOT_TASKS,
  default:        ADSENSE_SLOT_DASHBOARD,
}

export default function AdBanner({ slot = 'default', format = 'auto', type = 'banner' }) {
  const ref = useRef(null)
  const loaded = useRef(false)

  useEffect(() => {
    if (loaded.current || !ref.current) return
    loaded.current = true

    // ── "VIDEO" slot (used by the "Watch Ad Video" task) ────────────────────
    // Implemented as a Native Banner, since Video isn't offered on every
    // Adsterra account. Native Banner's embed is a container <div> with a
    // unique id/class plus an external script -- different shape from the
    // iframe-based Banner snippet below, so it's handled separately here.
    if (type === 'video') {
      if (ADSTERRA_VIDEO_KEY && ADSTERRA_VIDEO_KEY.startsWith('http')) {
        // Real Adsterra Native Banner snippet (confirmed from account):
        //   <script async data-cfasync="false" src="https://pl<ZONE_NUMBER>.effectivecpmnetwork.com/<KEY>/invoke.js"></script>
        //   <div id="container-<KEY>"></div>
        // The numeric subdomain (pl29870620...) is account/zone-specific
        // and can't be derived from the key alone -- so NEXT_PUBLIC_ADSTERRA_VIDEO_KEY
        // stores the FULL script src URL, not just the short key, and the
        // div id is parsed out of that same URL automatically below.
        const scriptSrc = ADSTERRA_VIDEO_KEY
        const keyMatch = scriptSrc.match(/\/([a-f0-9]{32})\/invoke\.js/i)
        const containerKey = keyMatch ? keyMatch[1] : ADSTERRA_VIDEO_KEY

        const script = document.createElement('script')
        script.async = true
        script.setAttribute('data-cfasync', 'false')
        script.src = scriptSrc
        ref.current.appendChild(script)

        const div = document.createElement('div')
        div.id = `container-${containerKey}`
        ref.current.appendChild(div)
      }
      return
    }

    // ── 1. Google AdSense (preferred — highest CPM) ─────────────────────────
    if (ADSENSE_PUBLISHER_ID && ADSENSE_PUBLISHER_ID !== 'ca-pub-XXXXXXXXXXXXXXXX') {
      const adSlot = SLOT_MAP[slot] || SLOT_MAP.default
      const ins = document.createElement('ins')
      ins.className = 'adsbygoogle'
      ins.style.display = 'block'
      ins.setAttribute('data-ad-client', ADSENSE_PUBLISHER_ID)
      ins.setAttribute('data-ad-slot', adSlot)
      ins.setAttribute('data-ad-format', format)
      ins.setAttribute('data-full-width-responsive', 'true')
      ref.current.appendChild(ins)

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

    // ── 2. Adsterra banner (great for Nigerian traffic, easy approval) ──────
    if (ADSTERRA_KEY && ADSTERRA_KEY !== 'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX') {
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
  }, [slot, format, type])

  const isConfigured = type === 'video'
    ? (ADSTERRA_VIDEO_KEY && ADSTERRA_VIDEO_KEY.startsWith('http'))
    : (ADSENSE_PUBLISHER_ID && ADSENSE_PUBLISHER_ID !== 'ca-pub-XXXXXXXXXXXXXXXX')
      || (ADSTERRA_KEY && ADSTERRA_KEY !== 'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX')
      || (MONETAG_ZONE_ID && MONETAG_ZONE_ID !== '1234567')

  return (
    <div
      ref={ref}
      className="rounded-xl flex items-center justify-center text-xs w-full"
      style={{
        background: '#1A1A26',
        border: '1px dashed rgba(212,160,23,0.25)',
        minHeight: type === 'video' ? 300 : 90,
        color: '#9090A8',
      }}
    >
      {!isConfigured && (
        <span style={{ padding: '0 1rem', textAlign: 'center', lineHeight: 1.6 }}>
          {type === 'video' ? 'Video Ad Slot' : `Ad Slot (${slot})`}<br />
          <span style={{ color: '#D4A017', fontSize: '0.65rem' }}>
            {type === 'video'
              ? 'Add NEXT_PUBLIC_ADSTERRA_VIDEO_KEY to .env.local to show real video ads'
              : 'Add NEXT_PUBLIC_ADSENSE_PUBLISHER_ID to .env.local to show real ads'}
          </span>
        </span>
      )}
    </div>
  )
}
