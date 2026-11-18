'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import SectionLabel from '@/components/ui/SectionLabel'
import Button from '@/components/ui/Button'
import { submitForm, FormData } from '@/lib/form'
import { WHATSAPP_URL } from '@/lib/site'

interface ContactFormProps {
  mode?: 'standalone' | 'embedded'
}

// Scattered mascot avatars (background texture). Add/remove entries to control density.
// Note: positions are explicit (not random) to avoid SSR hydration mismatch.
// className strings must stay literal so Tailwind detects them.
const MASCOT_DECORATIONS = [
  { src: 'super-avatar', className: 'absolute -top-4 -right-6 w-28 h-28 rotate-12 opacity-[0.09]' },
  { src: 'pointing-avatar', className: 'absolute -bottom-8 -left-5 w-32 h-32 -rotate-12 opacity-[0.09]' },
  { src: 'thumbsup-avatar', className: 'absolute top-1/3 -left-9 w-20 h-20 rotate-6 opacity-[0.08]' },
  { src: 'welcome-avatar', className: 'absolute bottom-1/4 -right-9 w-20 h-20 -rotate-6 opacity-[0.08]' },
  { src: 'thumbsup-avatar', className: 'absolute -top-5 left-1/4 w-16 h-16 -rotate-12 opacity-[0.07]' },
  { src: 'welcome-avatar', className: 'absolute top-2 left-1/2 w-14 h-14 rotate-6 opacity-[0.07]' },
  { src: 'super-avatar', className: 'absolute top-1/2 left-1/4 w-16 h-16 -rotate-6 opacity-[0.07]' },
  { src: 'pointing-avatar', className: 'absolute top-2/3 right-1/4 w-16 h-16 rotate-12 opacity-[0.07]' },
  { src: 'welcome-avatar', className: 'absolute top-[45%] right-8 w-14 h-14 rotate-12 opacity-[0.08]' },
  { src: 'super-avatar', className: 'absolute -bottom-5 right-1/3 w-16 h-16 rotate-6 opacity-[0.07]' },
  { src: 'thumbsup-avatar', className: 'absolute bottom-4 left-1/3 w-14 h-14 -rotate-12 opacity-[0.07]' },
  { src: 'pointing-avatar', className: 'absolute top-1/4 right-1/3 w-12 h-12 -rotate-6 opacity-[0.07]' },
]

// Valid ?plan= values. Must match the <option> values of the #cf-plan select below.
const PLAN_VALUES = ['powerup-60', 'powerup-120', '90-days', '180-days', '360-days']

export default function ContactForm({ mode = 'standalone' }: ContactFormProps) {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    phone: '',
    plan: '',
    experience: '',
    message: '',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')

  // Preselect the plan from /contact?plan=<id> (pricing CTAs). Read on mount, not with
  // useSearchParams, so the page stays statically prerendered without a Suspense boundary.
  useEffect(() => {
    const plan = new URLSearchParams(window.location.search).get('plan')
    if (plan && PLAN_VALUES.includes(plan)) {
      setFormData((prev) => ({ ...prev, plan }))
    }
  }, [])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const result = await submitForm(formData)
    if (result.success) {
      setStatus('success')
      setFormData({ name: '', phone: '', plan: '', experience: '', message: '' })
      setTimeout(() => setStatus('idle'), 3000)
    } else {
      setStatus('error')
      setTimeout(() => setStatus('idle'), 3000)
    }

    setIsLoading(false)
  }

  return (
    <section className={`${mode === 'embedded' ? 'pt-12 pb-24' : 'pt-20 pb-32'} ${mode === 'standalone' ? 'bg-surface' : ''}`}>
      <div className="max-w-2xl mx-auto px-4">
        {mode === 'standalone' && (
          <div className="mb-12">
            <SectionLabel className='mt-8'>LET'S GO</SectionLabel>
            <h1 className="font-rubik text-4xl md:text-5xl font-black text-text-primary mt-4 mb-4">
              הגשת מועמדות
            </h1>
            <p className="font-rubik text-muted">
              לא כל אחד מתקבל. מלא את הפרטים וליאב יחזור אליך תוך 24 שעות.
            </p>
          </div>
        )}

        {mode === 'embedded' && (
          <div className="mb-8 text-right">
            <h2 className="font-rubik text-3xl md:text-4xl font-black text-text-primary mb-3">
              הגשת מועמדות
            </h2>
            <p className="font-rubik text-muted">
              ליאב עובר על כל פנייה באופן אישי וחוזר אליך
            </p>
          </div>
        )}

        <div className="relative overflow-hidden bg-gradient-card border border-[var(--border-subtle)] rounded-card shadow-gold p-6 sm:p-8">
          {/* Scattered mascot avatars - background texture */}
          <div className="pointer-events-none absolute inset-0 select-none" aria-hidden="true">
            {MASCOT_DECORATIONS.map((avatar, idx) => (
              <Image
                key={idx}
                src={`/images/mascot/${avatar.src}.png`}
                alt=""
                width={140}
                height={140}
                className={avatar.className}
              />
            ))}
          </div>

          <form onSubmit={handleSubmit} className="relative z-10 space-y-5">
            <div>
              <label htmlFor="cf-name" className="sr-only">שם מלא</label>
              <input
                id="cf-name"
                type="text"
                name="name"
                placeholder="שם מלא"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full h-12 px-4 bg-bg border border-[var(--border-subtle)] rounded-card font-rubik text-right text-text-primary placeholder:text-muted focus:border-amber transition-colors"
              />
            </div>

            <div>
              <label htmlFor="cf-phone" className="sr-only">טלפון</label>
              <input
                id="cf-phone"
                type="tel"
                name="phone"
                placeholder="טלפון"
                value={formData.phone}
                onChange={handleChange}
                required
                className="w-full h-12 px-4 bg-bg border border-[var(--border-subtle)] rounded-card font-rubik text-right text-text-primary placeholder:text-muted focus:border-amber transition-colors"
              />
            </div>

            <div>
              <label htmlFor="cf-plan" className="sr-only">מסלול</label>
              <select
                id="cf-plan"
                name="plan"
                value={formData.plan}
                onChange={handleChange}
                required
                className="w-full h-12 pr-4 pl-10 bg-bg border border-[var(--border-subtle)] rounded-card font-rubik text-right text-text-primary focus:border-amber transition-colors appearance-none"
                style={{
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239A8868' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")",
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'left 1rem center',
                  backgroundSize: '16px',
                }}
              >
                <option value="">בחר מסלול</option>
                <option value="powerup-60">Power-Up שעה</option>
                <option value="powerup-120">Power-Up שעתיים</option>
                <option value="90-days">NUTZ 90 DAYS</option>
                <option value="180-days">תהליך 180 ימים</option>
                <option value="360-days">תהליך 360 ימים</option>
              </select>
            </div>

            <div>
              <label htmlFor="cf-experience" className="sr-only">רמת ניסיון</label>
              <select
                id="cf-experience"
                name="experience"
                value={formData.experience}
                onChange={handleChange}
                required
                className="w-full h-12 pr-4 pl-10 bg-bg border border-[var(--border-subtle)] rounded-card font-rubik text-right text-text-primary focus:border-amber transition-colors appearance-none"
                style={{
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239A8868' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")",
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'left 1rem center',
                  backgroundSize: '16px',
                }}
              >
                <option value="">רמת ניסיון</option>
                <option value="beginner">מתחיל</option>
                <option value="up-to-year">מתאמן עד שנה</option>
                <option value="year-plus">מתאמן שנה+</option>
                <option value="competitive">מתחרה</option>
              </select>
            </div>

            <div>
              <label htmlFor="cf-message" className="sr-only">הודעה</label>
              <textarea
                id="cf-message"
                name="message"
                placeholder="משהו שחשוב לך שאדע?"
                value={formData.message}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-3 bg-bg border border-[var(--border-subtle)] rounded-card font-rubik text-right text-text-primary placeholder:text-muted focus:border-amber resize-none transition-colors"
              />
            </div>

            <Button
              variant="primary"
              size="lg"
              type="submit"
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? 'שליחה...' : 'שלח מועמדות'}
            </Button>

            {mode === 'embedded' && (
              <p className="text-center">
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener"
                  className="font-rubik text-sm text-muted underline underline-offset-4 hover:text-amber transition-colors"
                >
                  מעדיפים וואטסאפ? דברו איתי ישירות
                </a>
              </p>
            )}

            {status === 'success' && (
              <p className="text-center font-rubik text-power-gold">
                המועמדות נשלחה! ליאב יבדוק ויחזור אליך תוך 24 שעות.
              </p>
            )}

            {status === 'error' && (
              <p className="text-center font-rubik text-red-500">
                הייתה שגיאה. אנא נסה שוב.
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  )
}
