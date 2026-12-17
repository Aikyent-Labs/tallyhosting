import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Loader2, Mail, MapPin, Phone } from 'lucide-react'
import { PhoneInput } from 'react-international-phone'
import 'react-international-phone/style.css'
import { CONTACT_PAGE_PATH, contactSection, THANK_YOU_PAGE_PATH } from '../data/content'
import { Seo } from '../components/Seo'
import { breadcrumbSchema } from '../lib/seoSchemas'
import { submitContactToSheet } from '../lib/contactSheet'
import { showToast } from '../lib/toast'

type FormState = {
  name: string
  email: string
  phone: string
  subject: string
  message: string
  company_website: string
}

type Errors = Partial<Record<'name' | 'email' | 'phone' | 'message', string>>

const emptyForm: FormState = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
  company_website: '',
}

const inputClass =
  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40'
const labelClass = 'mb-1.5 block text-sm font-medium text-gray-700'

const contactCards = [
  { icon: Mail, label: 'Email', value: contactSection.email, href: `mailto:${contactSection.email}` },
  {
    icon: Phone,
    label: 'Phone',
    value: contactSection.phone,
    href: `tel:${contactSection.phone.replace(/\s+/g, '')}`,
  },
  { icon: MapPin, label: 'Office', value: contactSection.office.address },
]

/** Digits after the dial code, e.g. "+91 98765" → 5 */
function localDigits(phone: string) {
  const digits = phone.replace(/\D/g, '')
  return phone.startsWith('+91') ? digits.length - 2 : digits.length
}

function validate(form: FormState): Errors {
  const errors: Errors = {}
  if (form.name.trim().length < 2) errors.name = 'Please enter your name'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
    errors.email = 'Please enter a valid email'
  }
  // Phone is optional, but if typed it must look like a real number
  const local = localDigits(form.phone)
  if (local > 0 && local < 7) errors.phone = 'Please enter a valid phone number'
  if (form.message.trim().length < 5) errors.message = 'Please tell us a little about your query'
  return errors
}

export function ContactUsPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState<FormState>(emptyForm)
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)

  const update = (field: keyof FormState, value: string) => {
    setForm((f) => ({ ...f, [field]: value }))
    if (field in errors) setErrors((e) => ({ ...e, [field]: undefined }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      await submitContactToSheet({
        name: form.name.trim(),
        email: form.email.trim(),
        // PhoneInput keeps just the dial code ("+91") when nothing was typed
        phone: localDigits(form.phone) > 0 ? form.phone : '',
        subject: form.subject.trim(),
        message: form.message.trim(),
        company_website: form.company_website,
      })
      setForm(emptyForm)
      navigate(THANK_YOU_PAGE_PATH, { state: { name: form.name.trim().split(' ')[0] } })
    } catch (error) {
      console.error('Contact form submission failed:', error)
      showToast(
        error instanceof Error ? error.message : 'Something went wrong. Please try again.',
        'error',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const errorText = (field: keyof Errors) =>
    errors[field] && <p className="mt-1 text-xs text-rose-500">{errors[field]}</p>
  const borderFor = (field: keyof Errors) => (errors[field] ? 'border-rose-400' : 'border-gray-200')

  return (
    <main className="relative overflow-x-clip bg-slate-50">
      <Seo
        title="Contact Us"
        description="Get in touch with TallyHosting. Send us a message about Tally on Cloud hosting and our team will get back to you within 24 hours."
        canonicalPath={CONTACT_PAGE_PATH}
        jsonLd={breadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Contact Us', path: CONTACT_PAGE_PATH },
        ])}
      />
      {/* Navbar spacer */}
      <div className="h-16 lg:h-[72px]" />
      <div className="pointer-events-none absolute -right-32 top-24 h-[420px] w-[420px] rounded-full bg-primary/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <h1 className="text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
            Get in Touch
          </h1>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-gray-600">
            Have a project in mind? Send us a message and we'll get back to you within 24 hours.
          </p>

          <ul className="mt-10 space-y-8">
            {contactCards.map(({ icon: Icon, label, value, href }) => (
              <li key={label} className="flex items-start gap-4 sm:px-3">
                <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="pt-0.5">
                  <p className="text-sm text-gray-500">{label}</p>
                  {href ? (
                    <a href={href} className="text-base text-navy transition-colors hover:text-primary">
                      {value}
                    </a>
                  ) : (
                    <p className="max-w-xs text-base leading-relaxed text-navy">{value}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
        >
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
          >
            {/* Honeypot — hidden from people, filled by bots */}
            <input
              type="text"
              name="company_website"
              value={form.company_website}
              onChange={(e) => update('company_website', e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute -left-[9999px] h-0 w-0 opacity-0"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className={labelClass}>
                  Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="contact-name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                  placeholder="Your name"
                  className={`${inputClass} ${borderFor('name')}`}
                />
                {errorText('name')}
              </div>
              <div>
                <label htmlFor="contact-email" className={labelClass}>
                  Email <span className="text-rose-500">*</span>
                </label>
                <input
                  id="contact-email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  placeholder="you@company.com"
                  className={`${inputClass} ${borderFor('email')}`}
                />
                {errorText('email')}
              </div>
            </div>

            <div className="mt-4">
              <label className={labelClass}>Phone Number</label>
              <PhoneInput
                defaultCountry="in"
                preferredCountries={['in', 'us', 'gb', 'ae', 'sg']}
                value={form.phone}
                onChange={(phone) => update('phone', phone)}
                placeholder="98765 43210"
                className="demo-phone-input contact-phone-input"
                inputClassName={`demo-phone-input__field ${errors.phone ? 'border-rose-400' : ''}`}
                countrySelectorStyleProps={{
                  buttonClassName: 'demo-phone-input__country-btn',
                  dropdownStyleProps: { className: 'partner-phone-input__dropdown' },
                }}
              />
              {errorText('phone')}
            </div>

            <div className="mt-4">
              <label htmlFor="contact-subject" className={labelClass}>
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                value={form.subject}
                onChange={(e) => update('subject', e.target.value)}
                placeholder="How can we help?"
                className={`${inputClass} border-gray-200`}
              />
            </div>

            <div className="mt-4">
              <label htmlFor="contact-message" className={labelClass}>
                Message <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="contact-message"
                rows={5}
                value={form.message}
                onChange={(e) => update('message', e.target.value)}
                placeholder="Tell us about your project..."
                className={`${inputClass} resize-none ${borderFor('message')}`}
              />
              {errorText('message')}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-pink-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-primary/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? 'Sending...' : 'Send message'}
            </button>
          </form>
        </motion.div>
      </div>
    </main>
  )
}
