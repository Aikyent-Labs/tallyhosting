import { useEffect } from 'react'

const SNAPWIDGET_SCRIPT_SRC = 'https://snapwidget.com/js/snapwidget.js'
const SNAPWIDGET_EMBED_SRC = 'https://snapwidget.com/embed/13122a36-3482-4244-92af-dc5dfc5a2ba7'

/** Instagram feed (SnapWidget) shown on the home page below the CTA banner. */
export function InstagramFeedSection() {
  useEffect(() => {
    // snapwidget.js auto-resizes iframes with class "snapwidget-widget".
    // Load it after the iframe is in the DOM (re-add on each mount so it picks up the iframe).
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SNAPWIDGET_SCRIPT_SRC}"]`)
    existing?.remove()
    const script = document.createElement('script')
    script.src = SNAPWIDGET_SCRIPT_SRC
    script.async = true
    document.body.appendChild(script)
    return () => {
      script.remove()
    }
  }, [])

  return (
    <section className="pb-12 lg:pb-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-8 max-w-3xl text-center lg:mb-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#feda75] via-[#d62976] to-[#4f5bd5] px-4 py-1.5 text-[11px] font-bold tracking-[0.12em] text-white shadow-md shadow-[#d62976]/20 sm:text-xs">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <rect x="2" y="2" width="20" height="20" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" />
            </svg>
            STAY CONNECTED
          </span>
          <h2 className="mt-5 text-2xl font-extrabold leading-tight text-navy sm:text-3xl lg:text-4xl">
            Follow Us on <span className="text-primary">Instagram</span>
          </h2>
          <p className="mt-3 text-sm text-gray-500 sm:text-base">
            Latest offers, product updates and Tally tips — straight from our feed.
          </p>
        </div>
        <iframe
          src={SNAPWIDGET_EMBED_SRC}
          className="snapwidget-widget rounded-3xl"
          allowTransparency
          frameBorder={0}
          scrolling="no"
          loading="lazy"
          style={{ border: 'none', overflow: 'hidden', width: '100%' }}
          title="Posts from Instagram"
        />
      </div>
    </section>
  )
}
