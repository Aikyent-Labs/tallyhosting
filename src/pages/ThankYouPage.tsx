import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Check, Home } from 'lucide-react'
import { Seo } from '../components/Seo'
import { CONTACT_PAGE_PATH, THANK_YOU_PAGE_PATH } from '../data/content'

/** Shown after the Contact Us form submits: a page with a dialog offering Back / Home */
export function ThankYouPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const firstName = (location.state as { name?: string } | null)?.name
  const homeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    homeRef.current?.focus()
    // Page behind the overlay must not scroll
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  // Back returns to the form the visitor came from; direct visits go to the contact page
  const goBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate(CONTACT_PAGE_PATH)
  }

  return (
    // Full-screen overlay above navbar/footer, so only the thank-you modal is visible
    <main className="fixed inset-0 z-[10002] flex items-center justify-center overflow-y-auto bg-slate-100 p-4">
      <Seo title="Thank You" canonicalPath={THANK_YOU_PAGE_PATH} noindex />
      <div className="pointer-events-none absolute inset-0 bg-navy/50 backdrop-blur-md" />
      <div className="pointer-events-none absolute -left-24 top-20 h-80 w-80 rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-pink-400/20 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="thank-you-heading"
        className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl bg-white text-center shadow-2xl"
      >
        <div className="bg-gradient-to-b from-primary-light to-white px-6 pb-2 pt-10">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.15 }}
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary to-pink-500 shadow-lg shadow-primary/30"
          >
            <Check className="h-10 w-10 text-white" strokeWidth={3} />
          </motion.div>
        </div>

        <div className="px-6 pb-8 pt-4 sm:px-8">
          <h1 id="thank-you-heading" className="text-2xl font-extrabold text-navy">
            Thank you{firstName ? `, ${firstName}` : ''}!
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-600 sm:text-base">
            Your message has been received. Our team will get back to you within 24 hours.
          </p>

          <div className="mt-7 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white py-3 text-sm font-bold text-gray-700 transition-colors hover:border-primary hover:text-primary"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <button
              ref={homeRef}
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-pink-500 py-3 text-sm font-bold text-white shadow-lg shadow-primary/25 transition hover:brightness-110"
            >
              <Home className="h-4 w-4" />
              Home
            </button>
          </div>
        </div>
      </motion.div>
    </main>
  )
}
