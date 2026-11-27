import { Fragment } from 'react'
import Image from 'next/image'
import SectionLabel from '@/components/ui/SectionLabel'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import StaggerReveal from '@/components/ui/StaggerReveal'
import ScrollReveal from '@/components/ui/ScrollReveal'
import LoopVideo from '@/components/ui/LoopVideo'
import { methodCopy } from '@/data/copy'
import { rankStages, rankLevelCount, rankingSystem } from '@/data/ranking'

/** The reel in /method's "הדרך לתרגול" block: planche, handstand and front lever on the beach bars. */
const LIAV_REEL_URL = 'https://www.instagram.com/p/Dffnub7O2QU/'

interface MethodProps {
  mode?: 'teaser' | 'full'
}

/*
 * Home teaser: a split section, text + Liav's NUTZ Ranking System on one side, a full-height
 * photo on the other. /method renders the full mode below.
 *
 * Desktop (lg+): two grid columns, text 55% on the right (RTL start), photo 45% on the left,
 * flush with the screen edge and as tall as the section. The text column's right padding lines
 * its content up with the max-w-6xl px-4 container the other sections use: the column is 55% of
 * the section, so 100% / 1.1 is half the section width, and (half - 36rem) + 1rem is that
 * container's side offset. It falls back to 1rem when the container is full width.
 *
 * Mobile (below lg): the photo on top, always full width (no side bands), 4:5 but at most 70svh
 * tall. On landscape phones 70svh would make it wider than 1.6:1 and crop the figure, so the
 * height cap never goes below 62.5vw (width / 1.6): there it is 1.6:1, taller than the screen.
 *
 * Photo: 1132x2000. The figure (feet to head, parallettes and the sand under them) spans
 * x 220-1040, y 1000-1540. object-position 90% 68% keeps that box in frame for box aspects from
 * about 0.45 (narrow, cover crops the sides) to 1.6 (wide, cover crops top and bottom); at 100%
 * text every desktop size is about 0.5 or wider. Narrower boxes happen on desktops up to about
 * 1440 with the a11y 150% text, where the stage path goes vertical and the section gets much
 * taller: the frame then keeps the head and crops from the feet (1440 loses the feet, 1280 the
 * lower legs, 1024 the legs and the rear hand).
 *
 * Stage path: a container query (in rem, so it follows the a11y text size) switches it from a
 * vertical list to a horizontal row once five nodes fit: the widest node rows ("רמות 100-500",
 * "BrokenNut") are about 5.5rem, so 5 x 5.7rem + 4 gaps of 0.5rem = 30.5rem.
 * Geometry (keep in sync): every node starts with a --dot box (1.75rem, one line of the stage
 * name); the stem is a 0.25rem bar drawn by each node except the last, from its dot centre to the
 * next one, across the list gap (1.25rem vertical, 0.5rem horizontal).
 */

/**
 * ScrollReveal's GSAP tween sets inline opacity/transform. Under OS reduced motion or the a11y
 * widget's "stop animations" (html.a11y-no-motion) these win over it, so the block just shows.
 */
const NO_MOTION =
  'motion-reduce:!transform-none motion-reduce:!opacity-100 [.a11y-no-motion_&]:!transform-none [.a11y-no-motion_&]:!opacity-100'

/** "BrokenNut" -> Broken<wbr>Nut, so a level name that has to wrap breaks between Liav's words. */
function withWordBreaks(name: string) {
  return name.split(/(?=[A-Z])/).map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {part}
    </Fragment>
  ))
}

function MethodTeaser() {
  return (
    <section className="bg-bg lg:grid lg:grid-cols-[minmax(0,55fr)_minmax(0,45fr)]">
      <div className="relative aspect-[4/5] max-h-[max(70svh,62.5vw)] w-full overflow-hidden bg-surface lg:col-start-2 lg:row-start-1 lg:aspect-auto lg:max-h-none">
        <Image
          src="/images/skills/liav-planche-parallettes-sunset.jpg"
          alt="ליאב ברודש בפלאנץ על מקבילונים בחוף בשקיעה"
          fill
          // lg: the 45% column. Below lg: always full width.
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="object-cover photo-grade"
          style={{ objectPosition: '90% 68%' }}
        />
      </div>

      <div className="px-4 pb-20 pt-12 lg:col-start-1 lg:row-start-1 lg:py-20 lg:pl-12 lg:pr-[max(1rem,calc(100%_/_1.1_-_35rem))] xl:pl-16">
        <ScrollReveal className={NO_MOTION}>
          <SectionLabel>THE NUTZ METHOD</SectionLabel>
          <h2 className="font-rubik text-4xl md:text-5xl font-black text-text-primary mt-4 mb-8">
            השיטה לשליטה
          </h2>
        </ScrollReveal>

        <ScrollReveal className={NO_MOTION}>
          <ol role="list" className="space-y-5">
            {methodCopy.steps.map((step) => (
              <li key={step.number} className="flex items-baseline gap-4">
                <span className="w-7 shrink-0 font-bebas text-2xl leading-none text-flame">
                  {step.number}
                </span>
                <div className="min-w-0">
                  <h3 className="font-rubik text-lg font-bold text-text-primary">{step.title}</h3>
                  <p className="mt-1 font-rubik text-base leading-relaxed text-muted">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </ScrollReveal>

        <ScrollReveal className={`mt-12 ${NO_MOTION}`}>
          <h3
            id="nutz-ranking-title"
            lang="en"
            className="font-bebas text-2xl tracking-widest text-cream"
          >
            {rankingSystem.title}
          </h3>
          <p className="mt-1 font-rubik text-base text-muted">{rankingSystem.subtitle}</p>

          <div className="mt-5 [container-type:inline-size]">
            <ol
              role="list"
              aria-labelledby="nutz-ranking-title"
              className="grid gap-y-5 [--dot:1.75rem] [@container(min-width:30.5rem)]:grid-cols-5 [@container(min-width:30.5rem)]:gap-x-2"
            >
              {rankStages.map((stage, i) => {
                const isStart = i === 0
                const isLast = i === rankStages.length - 1
                return (
                  <li
                    key={stage.id}
                    className={`relative flex gap-3 [@container(min-width:30.5rem)]:flex-col [@container(min-width:30.5rem)]:items-center [@container(min-width:30.5rem)]:gap-2 [@container(min-width:30.5rem)]:text-center ${
                      isLast
                        ? ''
                        : 'before:absolute before:right-[calc(var(--dot)_/_2_-_0.125rem)] before:top-[calc(var(--dot)_/_2)] before:bottom-[calc(-1.25rem_-_var(--dot)_/_2)] before:w-1 before:rounded-full before:bg-[rgba(212,162,78,0.28)] [@container(min-width:30.5rem)]:before:right-1/2 [@container(min-width:30.5rem)]:before:left-[calc(-50%_-_0.5rem)] [@container(min-width:30.5rem)]:before:top-[calc(var(--dot)_/_2_-_0.125rem)] [@container(min-width:30.5rem)]:before:bottom-auto [@container(min-width:30.5rem)]:before:h-1 [@container(min-width:30.5rem)]:before:w-auto'
                    }`}
                  >
                    {/* Dot. The start (root) is filled with a ring; the rest are hollow. The
                        bg-coloured shadow cuts the stem around the dot, as on the pricing trunk. */}
                    <span
                      aria-hidden="true"
                      className="relative flex h-[var(--dot)] w-[var(--dot)] shrink-0 items-center justify-center"
                    >
                      <span
                        className={
                          isStart
                            ? 'h-4 w-4 rounded-full bg-amber shadow-[0_0_0_4px_var(--color-bg),0_0_0_6px_rgba(212,162,78,0.4)]'
                            : 'h-3 w-3 rounded-full border-2 border-amber bg-bg shadow-[0_0_0_4px_var(--color-bg)]'
                        }
                      />
                    </span>

                    <div className="min-w-0">
                      <p className="flex flex-wrap items-baseline gap-x-2 [@container(min-width:30.5rem)]:flex-col [@container(min-width:30.5rem)]:items-center">
                        <span
                          lang={stage.nameLang}
                          className="font-rubik text-lg font-bold text-text-primary"
                        >
                          {stage.name}
                        </span>
                        {/* Not isolated, like the Stats numbers: "1000+" shows as "+1000" in RTL.
                            The "a-b" ranges are one number run and read left to right either way. */}
                        <span className="font-rubik text-sm text-muted">רמות {stage.range}</span>
                      </p>
                      <p
                        lang="en"
                        className="font-rubik text-base font-bold leading-tight text-gold-bright [overflow-wrap:anywhere]"
                      >
                        {withWordBreaks(stage.example)}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>

          <p className="mt-8 font-rubik text-base text-cream">
            {rankLevelCount} רמות. כולם מתחילים מהשורש.
          </p>
          <Button variant="link" size="lg" href="/method" className="mt-3">
            עוד על השיטה <span aria-hidden="true">←</span>
          </Button>
        </ScrollReveal>
      </div>
    </section>
  )
}

export default function Method({ mode = 'teaser' }: MethodProps) {
  if (mode === 'teaser') return <MethodTeaser />

  return (
    <section className="py-20 bg-bg">
      <div className="max-w-6xl mx-auto px-4">
        <ScrollReveal className="mb-12">
          <SectionLabel>THE NUTZ METHOD</SectionLabel>
          <h2 className="font-rubik text-4xl md:text-5xl font-black text-text-primary mt-4 mb-8">
            השיטה לשליטה
          </h2>
        </ScrollReveal>

        <StaggerReveal className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {methodCopy.steps.map((step) => (
            <Card key={step.number}>
              <div className="font-bebas text-2xl text-flame mb-4">שלב {step.number}</div>
              <h3 className="font-rubik text-lg font-bold text-text-primary mb-2">{step.title}</h3>
              <p className="font-rubik text-muted text-base leading-relaxed">{step.description}</p>
            </Card>
          ))}
        </StaggerReveal>

        {/* Liav's reel, 9:16 with no bars. Mobile: below the text, at most 75svh tall, centred.
            md+: a column exactly as wide as the video, on the start (right) edge in line with the
            cards above, and the text right next to it. The video is at most 70vh or 40rem tall, so
            it doesn't tower over the two lines beside it, and never wider than the text column
            (50vw - 2rem: half the px-4 container minus half the gap-8). */}
        <ScrollReveal className="mb-12 grid grid-cols-1 md:grid-cols-[auto_minmax(0,1fr)] gap-8 items-center">
          <div className="order-2 md:order-1 flex flex-col items-center md:w-[min(70vh*9/16,40rem*9/16,50vw_-_2rem)]">
            <LoopVideo
              src="/videos/liav-bars-flow.mp4"
              poster="/videos/liav-bars-flow-poster.jpg"
              label="ליאב ברודש מבצע פלאנץ, עמידת ידיים ופרונט לבר על מקבילים בחוף"
              className="w-full max-w-[calc(75svh*9/16)] md:max-w-none"
            />
            {/* Same look as <Button variant="link" size="lg">, which can't open a new tab. */}
            <a
              href={LIAV_REEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block font-rubik text-lg font-semibold text-amber underline-offset-4 transition-colors duration-200 hover:text-gold-bright hover:underline"
            >
              לצפייה באינסטגרם <span aria-hidden="true">←</span>
            </a>
          </div>
          <div className="order-1 md:order-2">
            <h3 className="font-rubik text-2xl font-bold text-text-primary mb-4">הדרך לתרגול</h3>
            <p className="font-rubik text-muted mb-4">כאן תוכל ללמוד על כל השלבים של השיטה שלנו ואיך הם עובדים יחד ליצור תוצאות מדהימות.</p>
          </div>
        </ScrollReveal>

        <ScrollReveal>
          <Card className="mb-12">
            <h3 className="font-bebas text-amber text-lg mb-4 tracking-wide uppercase">
              {methodCopy.powerup.title}
            </h3>
            <p className="font-rubik text-muted">{methodCopy.powerup.text}</p>
          </Card>
        </ScrollReveal>
      </div>
    </section>
  )
}
