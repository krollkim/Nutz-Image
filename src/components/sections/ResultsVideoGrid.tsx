'use client'

import { useState } from 'react'
import VideoTestimonialCard, { RESET_EVENT } from '@/components/ui/VideoTestimonialCard'
import { pillars, type Pillar, type VideoTestimonial } from '@/data/testimonials'

type Filter = 'all' | Pillar

const CHIPS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'הכל' },
  ...pillars.map((p) => ({ key: p, label: p })),
]

/** Grid card uids share this prefix, so a filter change can stop all of them at once. */
const UID_PREFIX = 'grid-'

/**
 * /results: filter chips + the video grid (every trainee but the featured one). The chips filter
 * the grid only. A filter change stops whatever grid video is playing and resets the cards.
 * Mobile: chips scroll sideways in one line, 2 columns. md: 3 columns. lg: 4.
 */
export default function ResultsVideoGrid({ people }: { people: VideoTestimonial[] }) {
  const [filter, setFilter] = useState<Filter>('all')
  const shown = filter === 'all' ? people : people.filter((p) => p.pillar === filter)

  const choose = (key: Filter) => {
    window.dispatchEvent(new CustomEvent(RESET_EVENT, { detail: UID_PREFIX }))
    setFilter(key)
  }

  return (
    <>
      {/* Heading outline: below lg nothing else sits between the hero h1 and the cards' h3s. */}
      <h2 className="sr-only">עדויות וידאו</h2>
      <div
        role="group"
        aria-label="סינון לפי מסלול"
        className="-mx-4 mb-7 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:mb-10 md:flex-wrap md:gap-2.5 md:overflow-visible md:px-0 md:pb-0"
      >
        {CHIPS.map((chip) => {
          const active = filter === chip.key
          return (
            <button
              key={chip.key}
              type="button"
              aria-pressed={active}
              onClick={() => choose(chip.key)}
              className={`h-11 flex-none cursor-pointer whitespace-nowrap rounded-pill border px-[1.125rem] font-rubik text-[0.9375rem] focus-visible:outline-gold-bright md:px-[1.375rem] md:text-base md:focus-visible:outline-offset-[3px] ${
                active
                  ? 'border-amber bg-[rgba(212,162,78,0.16)] font-semibold text-gold-bright'
                  : 'border-[rgba(212,162,78,0.25)] bg-transparent font-medium text-cream md:hover:border-[rgba(212,162,78,0.6)] md:hover:bg-[rgba(58,36,16,0.5)]'
              }`}
            >
              {chip.label}
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-2 items-start gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-8 md:gap-y-14 lg:grid-cols-4">
        {shown.map((p) => (
          <VideoTestimonialCard
            key={p.id}
            person={p}
            uid={`${UID_PREFIX}${p.id}`}
            showQuote={!!p.quote}
            sizes="(min-width: 1024px) 264px, (min-width: 768px) 33vw, 50vw"
          />
        ))}
      </div>
    </>
  )
}
