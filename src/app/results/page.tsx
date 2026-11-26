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
        // Same photo as the default (no trainee photo yet). y 15% instead of 25%: at 1280x720 the
        // top of the hair sat under the fixed header.
        image={{
          src: '/images/hero/hero-image.JPG',
          alt: 'ליאב ברודש',
          objectPosition: '50% 15%',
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
