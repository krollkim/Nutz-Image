import SectionLabel from '@/components/ui/SectionLabel'
import Card from '@/components/ui/Card'
import DualCTA from '@/components/ui/DualCTA'
import StaggerReveal from '@/components/ui/StaggerReveal'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { homeCopy } from '@/data/copy'
import { PRICING_PATH } from '@/lib/site'

/** "How to start" - application, then Power-Up, then the process. Lowers the commitment of the first step. */
export default function HowToStart() {
  const { label, title, steps } = homeCopy.start

  return (
    <section className="py-20 bg-bg">
      <div className="max-w-6xl mx-auto px-4">
        <ScrollReveal className="mb-12">
          <SectionLabel>{label}</SectionLabel>
          <h2 className="font-rubik text-4xl md:text-5xl font-black text-text-primary mt-4">
            {title}
          </h2>
        </ScrollReveal>

        <StaggerReveal className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {steps.map((step, idx) => (
            <Card key={step.title}>
              <div className="font-bebas text-2xl text-flame mb-4">צעד {idx + 1}</div>
              <h3 className="font-rubik text-lg font-bold text-text-primary mb-2">{step.title}</h3>
              <p className="font-rubik text-muted text-base leading-relaxed">{step.text}</p>
            </Card>
          ))}
        </StaggerReveal>

        <DualCTA secondaryText="מסלולים ומחירים" secondaryHref={PRICING_PATH} />
      </div>
    </section>
  )
}
