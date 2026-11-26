import SectionLabel from '@/components/ui/SectionLabel'
import DualCTA from '@/components/ui/DualCTA'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { homeCopy } from '@/data/copy'
import { PRICING_PATH } from '@/lib/site'

interface HowToStartProps {
  /** Where "הגשת מועמדות" goes. The home page passes "#apply" (the form right below). */
  applyHref?: string
}

/**
 * "How to start" - application, then Power-Up, then the process. Lowers the commitment of the first step.
 * A compact stepper (not cards): one row joined by a line from md, a vertical list below md.
 * RTL, so step 1 sits on the right and the connector runs leftward to the next step.
 */
export default function HowToStart({ applyHref = '/contact' }: HowToStartProps) {
  const { label, title, steps } = homeCopy.start

  return (
    <section className="py-20 bg-surface">
      <div className="max-w-6xl mx-auto px-4">
        <ScrollReveal className="mb-10 md:mb-12">
          <SectionLabel>{label}</SectionLabel>
          <h2 className="font-rubik text-4xl md:text-5xl font-black text-text-primary mt-4">
            {title}
          </h2>
        </ScrollReveal>

        <ScrollReveal className="mb-10 md:mb-12">
          {/* role="list": list-style none drops the list semantics in Safari/VoiceOver */}
          <ol role="list" className="grid grid-cols-1 md:grid-cols-3">
            {steps.map((step, idx) => {
              const last = idx === steps.length - 1
              return (
                <li key={step.title} className={`relative flex items-start gap-4 md:block ${last ? '' : 'pb-7 md:pb-0'}`}>
                  {/* Below md: vertical connector from this node down to the next one */}
                  {!last && (
                    <span
                      aria-hidden="true"
                      className="md:hidden absolute top-11 bottom-2 right-[calc(1.125rem-0.5px)] w-px bg-[linear-gradient(180deg,rgba(224,123,45,0.7),rgba(212,162,78,0.25))]"
                    />
                  )}

                  <div className="flex shrink-0 items-center md:mb-5">
                    {/* Digit only, so Bebas never has to draw Hebrew */}
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[rgba(224,123,45,0.7)] font-bebas text-xl leading-none text-flame">
                      {idx + 1}
                    </span>
                    {/* From md: horizontal connector + arrowhead pointing at the next step */}
                    {!last && (
                      <span aria-hidden="true" className="hidden md:flex flex-1 items-center mx-3">
                        <span className="h-px flex-1 bg-[linear-gradient(270deg,rgba(224,123,45,0.7),rgba(212,162,78,0.25))]" />
                        <svg viewBox="0 0 8 12" className="h-3 w-2 shrink-0 text-[rgba(212,162,78,0.55)]" fill="none">
                          <path d="M7 1 2 6l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                    )}
                  </div>

                  <div className={`min-w-0 pt-1 md:pt-0 ${last ? '' : 'md:pe-8'}`}>
                    {/* nowrap from md: at 768px with 150% text the column is narrow and "Power-Up" broke at its hyphen */}
                    <h3 className="font-rubik text-lg font-bold text-text-primary mb-1.5 md:whitespace-nowrap">{step.title}</h3>
                    <p className="font-rubik text-muted text-[0.9375rem] leading-relaxed">{step.text}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </ScrollReveal>

        {/* id: FloatingCTA hides its pill while this row is on screen */}
        <div id="start-cta">
          <DualCTA
            secondaryText="מסלולים ומחירים"
            secondaryHref={PRICING_PATH}
            secondaryVariant="link"
            arrow
            primaryHref={applyHref}
          />
        </div>
      </div>
    </section>
  )
}
