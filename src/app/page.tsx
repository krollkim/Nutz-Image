import type { Metadata } from 'next'
import HomeHero from '@/components/sections/HomeHero'
import Stats from '@/components/sections/Stats'
import Hook from '@/components/sections/Hook'
import Method from '@/components/sections/Method'
import About from '@/components/sections/About'
import Testimonials from '@/components/sections/Testimonials'
import Audience from '@/components/sections/Audience'
import HowToStart from '@/components/sections/HowToStart'
import FAQ from '@/components/sections/FAQ'
import ContactForm from '@/components/sections/ContactForm'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { homeCopy } from '@/data/copy'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  title: 'NUTZ - להתחיל ולהתקדם בקליסטניקס באונליין',
  description: 'תהליכי קליסטניקס אונליין עם ליאב ברודש. ליווי 1:1 אישי, שיטה מוכחת, 300+ תהליכים מלאים. הגש מועמדות.',
}

export default function Home() {
  return (
    <main>
      <HomeHero
        label={homeCopy.hero.label}
        service={homeCopy.hero.service}
        story={homeCopy.hero.story}
        title={homeCopy.hero.title}
        ctaPrimary={{ text: homeCopy.hero.ctaPrimary, href: '/contact' }}
        ctaSecondary={{ text: homeCopy.hero.ctaSecondary, href: '/results' }}
      />
      <Stats stats={homeCopy.stats} />
      <ScrollReveal>
        <Hook quote={homeCopy.hook.quote} />
      </ScrollReveal>
      <Audience />
      <ScrollReveal>
        <About mode="teaser" />
      </ScrollReveal>
      <Method mode="teaser" />
      <Testimonials mode="teaser" />
      {/* Default bg here: it now follows Testimonials (bg-surface), and HowToStart below takes the surface band */}
      <ScrollReveal>
        <FAQ category="home" />
      </ScrollReveal>
      {/* Leads straight into the form: its "הגשת מועמדות" jumps to #apply instead of leaving for /contact */}
      <HowToStart applyHref="#apply" />
      {/* Anchor outside ScrollReveal (no transform). scroll-mt = the fixed header (py-4 + 52px logo), so it
          also holds at 150% text and no strip of the section above shows under the header.
          tabIndex -1: Next focuses the hash target, so the next Tab goes into the form (no ring on the wrapper). */}
      <div id="apply" tabIndex={-1} className="scroll-mt-[calc(2rem+52px)] focus-visible:outline-none">
        <ScrollReveal>
          <ContactForm mode="embedded" />
        </ScrollReveal>
      </div>
    </main>
  )
}
