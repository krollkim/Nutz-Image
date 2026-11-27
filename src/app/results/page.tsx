import type { Metadata } from 'next'
import Hero from '@/components/sections/Hero'
import Testimonials from '@/components/sections/Testimonials'
import FAQ from '@/components/sections/FAQ'
import CtaSection from '@/components/sections/CtaSection'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { resultsCopy } from '@/data/copy'

export const metadata: Metadata = {
  alternates: { canonical: '/results' },
  title: 'תוצאות - NUTZ Calisthenics',
  description: 'מאפס לעמידת ידיים. ממקום אחרון לראשון. תוצאות אמיתיות ממתאמנים אמיתיים בתהליך עם ליאב ברודש.',
}

export default function ResultsPage() {
  return (
    <main>
      <Hero
        title={resultsCopy.hero.title}
        subtitle={resultsCopy.hero.subtitle}
        // Same photo as the default (no trainee photo yet). y 25% keeps the desktop framing (hair
        // near the top, waistband in frame) and the hair and both fists in frame on every size
        // checked, where 0-28% works. The tightest are the one-column boxes at their 5:4 cap
        // (559x400, 560x487, 660x650, 768x1024).
        image={{
          src: '/images/hero/hero-image.JPG',
          alt: 'ליאב ברודש',
          objectPosition: '50% 25%',
        }}
      />
      <Testimonials mode="full" />
      <ScrollReveal>
        <FAQ category="results" />
      </ScrollReveal>
      <ScrollReveal>
        <CtaSection
          text="רוצה להיות הסיפור הבא?"
          buttonText="הגשת מועמדות"
          buttonHref="/contact"
        />
      </ScrollReveal>
    </main>
  )
}
