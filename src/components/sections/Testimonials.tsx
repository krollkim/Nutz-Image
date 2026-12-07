import SectionLabel from '@/components/ui/SectionLabel'
import DualCTA from '@/components/ui/DualCTA'
import ScrollReveal from '@/components/ui/ScrollReveal'
import PillarTag from '@/components/ui/PillarTag'
import VideoTestimonialCard from '@/components/ui/VideoTestimonialCard'
import ResultsVideoGrid from '@/components/sections/ResultsVideoGrid'
import {
  videoTestimonials,
  homeVideoIds,
  orenFeaturedCopy,
  writtenTestimonials,
  type VideoTestimonial,
} from '@/data/testimonials'

interface TestimonialsProps {
  mode?: 'teaser' | 'full'
}

/*
 * Video testimonials (design: design_handoff_video_testimonials, artboards 1A/1C home, 1D/1E /results).
 * teaser: the home "תוצאות אמיתיות" band: three videos (Oren first, the rightmost), then the CTA row.
 * full: everything under the /results hero: featured Oren, filter chips + grid of the rest, the
 * written testimonials, and the slot for the Google reviews widget.
 * The cards themselves get no reveal animation; the section headers keep the site's ScrollReveal.
 */
export default function Testimonials({ mode = 'teaser' }: TestimonialsProps) {
  return mode === 'teaser' ? <HomeResults /> : <ResultsContent />
}

const H2 = 'font-rubik text-4xl md:text-5xl font-black text-text-primary mt-4'

function HomeResults() {
  const home = homeVideoIds
    .map((id) => videoTestimonials.find((p) => p.id === id))
    .filter((p): p is VideoTestimonial => p !== undefined)

  return (
    <section className="bg-surface py-[4.5rem] md:py-28">
      <div className="mx-auto max-w-6xl px-4">
        <ScrollReveal className="mb-9 md:mb-14">
          <SectionLabel>RESULTS</SectionLabel>
          <h2 className={H2}>תוצאות אמיתיות</h2>
        </ScrollReveal>
      </div>

      {/* Mobile: a swipe row, full bleed. It starts from the right (RTL) and the next card peeks in.
          md: three equal columns inside the container. */}
      <div
        role="list"
        aria-label="עדויות וידאו"
        className="flex snap-x snap-mandatory gap-4 md:snap-none overflow-x-auto overscroll-x-contain scroll-px-4 px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-auto md:grid md:max-w-6xl md:grid-cols-3 md:items-start md:gap-12 md:overflow-visible md:pb-0"
      >
        {home.map((p) => (
          <div role="listitem" key={p.id} className="flex-[0_0_264px] snap-start md:min-w-0">
            <VideoTestimonialCard
              person={p}
              uid={`home-${p.id}`}
              sizes="(min-width: 768px) 352px, 264px"
            />
          </div>
        ))}
      </div>

      <div className="mx-auto max-w-6xl px-4">
        {/* id: FloatingCTA hides its pill while this row (with its own "הגשת מועמדות") is on screen */}
        <div id="results-cta" className="mt-11 md:mt-16">
          <DualCTA secondaryText="עוד תוצאות" secondaryHref="/results" secondaryVariant="link" arrow />
        </div>
      </div>
    </section>
  )
}

function ResultsContent() {
  const oren = videoTestimonials.find((p) => p.id === 'oren')
  const rest = videoTestimonials.filter((p) => p.id !== 'oren')

  return (
    // pb + the FAQ's own py-20 below = the 88/120px gap the design puts between these blocks.
    <section className="bg-bg pb-2 pt-10 md:pb-10 md:pt-[4.5rem]">
      <div className="mx-auto max-w-6xl px-4">
        {oren && <FeaturedVideo person={oren} />}

        <div className="mt-14 md:mt-24">
          <ResultsVideoGrid people={rest} />
        </div>

        <div className="mt-[5.5rem] md:mt-[7.5rem]">
          <WrittenTestimonials />
        </div>

        <div className="mt-[5.5rem] md:mt-[7.5rem]">
          <GoogleReviewsSlot />
        </div>
      </div>
    </section>
  )
}

/**
 * The featured trainee (Oren) on /results. lg: one card, the video on the right (no meta under it)
 * and the text beside it. Below lg: the video full width (at most 416px, centred) with its meta and
 * quote under it. One player either way: the side panel and the card's meta swap at lg.
 */
function FeaturedVideo({ person }: { person: VideoTestimonial }) {
  const headline = person.headline ?? orenFeaturedCopy.headline
  const quote = person.quote ?? orenFeaturedCopy.quote
  const process = person.process ?? orenFeaturedCopy.process

  return (
    <div className="mx-auto max-w-[416px] rounded-card border border-border-color bg-gradient-card px-4 pb-6 pt-4 lg:grid lg:max-w-none lg:grid-cols-[380px_minmax(0,1fr)] lg:items-center lg:gap-16 lg:p-10">
      <VideoTestimonialCard
        person={{ ...person, quote }}
        uid={`featured-${person.id}`}
        showQuote
        metaClassName="lg:hidden"
        sizes="(min-width: 1024px) 380px, 384px"
      />
      <div className="hidden max-w-[560px] flex-col items-start gap-5 lg:flex">
        <PillarTag pillar={person.pillar} size="md" />
        <h2 className="m-0 text-[4.5rem] font-black leading-none text-text-primary">{person.name}</h2>
        <p
          className={`m-0 text-[1.875rem] font-bold leading-[1.3] ${person.headline ? 'text-cream' : 'text-muted'}`}
        >
          {headline}
        </p>
        <div className="mt-2 flex flex-col gap-1">
          <span aria-hidden="true" className="h-[30px] text-[4rem] font-black leading-[0.6] text-amber">
            ״
          </span>
          <p className="m-0 text-pretty text-[1.375rem] leading-[1.6] text-cream">{quote}</p>
        </div>
        <p className="m-0 mt-2 text-[0.9375rem] leading-[normal] text-muted">{process}</p>
      </div>
    </div>
  )
}

/** "במילים שלהם": the written testimonials. lg: 3 columns, md: 2, mobile: stacked. */
function WrittenTestimonials() {
  return (
    <>
      <ScrollReveal className="mb-7 md:mb-10">
        <SectionLabel>TESTIMONIALS</SectionLabel>
        <h2 className={H2}>במילים שלהם</h2>
      </ScrollReveal>

      <div className="flex flex-col gap-4 md:grid md:grid-cols-2 md:gap-8 lg:grid-cols-3">
        {writtenTestimonials.map((w) => (
          <figure
            key={w.quote}
            className="m-0 flex flex-col gap-3.5 rounded-card border border-border-color bg-gradient-card p-6 md:gap-5 md:p-8"
          >
            {/* md+: a large mark above the quote. Mobile: the quote marks are inline instead. */}
            <span
              aria-hidden="true"
              className="hidden h-6 text-[3.5rem] font-black leading-[0.6] text-amber md:block"
            >
              ״
            </span>
            <blockquote className="m-0 text-pretty text-[1.0625rem] leading-[1.7] text-cream md:text-lg md:leading-[1.7]">
              <span className="md:hidden">״</span>
              {w.quote}
              <span className="md:hidden">״</span>
            </blockquote>
            <figcaption className="flex flex-col items-start gap-1 md:mt-auto">
              <span className="flex flex-wrap items-center gap-2.5">
                {w.name ? (
                  <span className="text-[1.0625rem] font-black leading-[normal] text-text-primary md:text-lg md:leading-[normal]">
                    {w.name}
                  </span>
                ) : (
                  <span className="text-[1.0625rem] font-black leading-[normal] text-muted md:text-lg md:leading-[normal]">
                    שם יתעדכן
                  </span>
                )}
                {w.pillar && <PillarTag pillar={w.pillar} />}
              </span>
              <span className="text-sm leading-normal text-muted">{w.attribution}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  )
}

/** Reserved for the Google reviews widget: skeleton cards (md+) under a centred note. Replace with the widget. */
function GoogleReviewsSlot() {
  const note = 'מקום שמור לווידג׳ט ביקורות גוגל'
  return (
    <>
      <ScrollReveal className="mb-7 md:mb-10">
        <SectionLabel>GOOGLE REVIEWS</SectionLabel>
        <h2 className={H2}>ביקורות בגוגל</h2>
      </ScrollReveal>

      <div className="flex h-[180px] items-center justify-center rounded-card border border-dashed border-[var(--border-mid)] p-5 text-center text-[0.9375rem] leading-[normal] text-muted md:hidden">
        {note}
      </div>

      <div className="relative hidden grid-cols-3 gap-6 rounded-card border border-dashed border-[var(--border-mid)] p-8 md:grid">
        {[0, 1, 2].map((i) => (
          <div key={i} aria-hidden="true" className="flex flex-col gap-3 rounded-xl bg-[rgba(58,36,16,0.35)] p-6">
            <div className="flex items-center gap-3">
              <span className="h-10 w-10 rounded-pill bg-[rgba(240,228,204,0.08)]" />
              <span className="h-3 w-[120px] rounded-md bg-[rgba(240,228,204,0.1)]" />
            </div>
            <span className="h-2.5 w-full rounded-[5px] bg-[rgba(240,228,204,0.07)]" />
            <span className="h-2.5 w-[86%] rounded-[5px] bg-[rgba(240,228,204,0.07)]" />
            <span className="h-2.5 w-[60%] rounded-[5px] bg-[rgba(240,228,204,0.07)]" />
          </div>
        ))}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="rounded-pill bg-bg px-[1.125rem] py-2 text-[0.9375rem] leading-[normal] text-muted">
            {note}
          </span>
        </div>
      </div>
    </>
  )
}
