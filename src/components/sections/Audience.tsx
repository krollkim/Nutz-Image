import SectionLabel from '@/components/ui/SectionLabel'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import StaggerReveal from '@/components/ui/StaggerReveal'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { homeCopy } from '@/data/copy'

/** "Who is it for" - one card per audience segment, so visitors can find themselves. */
export default function Audience() {
  const { label, title, cards } = homeCopy.audience

  return (
    <section className="py-20 bg-bg">
      <div className="max-w-6xl mx-auto px-4">
        <ScrollReveal className="mb-12">
          <SectionLabel>{label}</SectionLabel>
          <h2 className="font-rubik text-4xl md:text-5xl font-black text-text-primary mt-4">
            {title}
          </h2>
        </ScrollReveal>

        <StaggerReveal className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cards.map((card) => (
            <Card key={card.title} className="flex flex-col">
              <h3 className="font-rubik text-xl font-bold text-gold-bright mb-3">{card.title}</h3>
              <p className="font-rubik text-muted text-base leading-relaxed mb-[1.625rem]">{card.text}</p>
              {/* The matching video testimonial on /results. Spacing from the design: 26px above, 6px
                  padding. mt-auto: the cards in a row are one height, so the links line up when one
                  text runs a line longer (768). self-start: link-wide, not card-wide. */}
              <Button variant="link" size="md" href={card.link.href} className="mt-auto self-start py-1.5">
                {card.link.text} <span aria-hidden="true">←</span>
              </Button>
            </Card>
          ))}
        </StaggerReveal>
      </div>
    </section>
  )
}
