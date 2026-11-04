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
