'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import Image from 'next/image'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { gsap } from '@/lib/gsap'

/*
 * Hero for the inner pages (about, method, results). The home page has its own, HomeHero.tsx.
 *
 * Two columns from 560px wide on screens at least 1.15 times as wide as tall (desktops, landscape
 * tablets, phones on their side): each two-column class carries the
 * [@media(min-width:560px)_and_(min-aspect-ratio:23/20)] variant. Everything else gets one
 * column: portrait screens, iPad Pro 13" (1024x1366) included, where a two-column photo column
 * was 512x1366 and cover cut the subject's sides; and near-square windows (800x790, 1100x1000),
 * where the photo at its full width and a readable text column do not fit side by side.
 *
 * Two columns: the section starts below the fixed header, as in HomeHero, so the whole photo box
 * is visible (with the photo under the header, a phone on its side lost 85 of its 390px and the
 * results photo could not get the hair clear of the header). The box is the screen height below
 * the header (--photo-h) and sticky, so a text column taller than the screen (landscape phones,
 * large a11y text) scrolls past the photo instead of stretching it. Its width is half the
 * screen, clamped to 0.68-1.2 times its height, and the minmax() floor keeps it at 0.68 or more:
 * - 0.68 is the widest photo's ratio (results, 3525x5184), so cover always shows each photo's
 *   full width and both fists stay in frame;
 * - at most 1.2, so on wide, short screens the visible height is still 46% of the method photo
 *   (1098x2000), whose figure takes 36%.
 * The text column takes the rest. It is a size container, so its content cannot widen it (no
 * sideways scroll), and the title is capped at 24cqw, so its longest word ("אמיתיות", about
 * 3.9em) always fits the column. Below lg its side padding is px-6 instead of px-12.
 *
 * One column: photo on top, full width and 60vh tall, but at least 80vw tall, so the box is never
 * wider than 5:4, the shape it already has on portrait iPads (1024x1366 is the tightest fit for
 * the photos). On phones and portrait tablets 60vh is the larger value; only near-square windows
 * and phones on their side under 560px wide get the taller box.
 */
const HEADER_H = 'calc(52px + 2rem + 1px)'

interface HeroImage {
  src: string
  alt: string
  /**
   * object-position for the cover crop. Defaults to '50% 25%'. A two-column box is never
   * proportionally narrower than 0.68, and a one-column box only on phones narrower than about
   * 1:2.45 (where the 60vh box is less than 0.68 times as wide as tall). So for these photos
   * cover fills the box's width: y picks the visible window and x has no effect. x only counts
   * in a box narrower than the photo's own ratio.
   */
  objectPosition?: string
}

interface HeroProps {
  label?: string
  title: string
  /** Size classes for the h1. Defaults to the shared hero size. */
  titleClassName?: string
  subtitle: string
  ctaPrimary?: { text: string; href: string }
  ctaSecondary?: { text: string; href: string }
  /** Photo for the image column. Defaults to Liav flexing by the pool at sunset. */
  image?: HeroImage
}

const DEFAULT_IMAGE: HeroImage = {
  src: '/images/hero/hero-image.JPG',
  alt: 'ליאב ברודש',
}

export default function Hero({
  label,
  title,
  titleClassName = 'text-5xl md:text-7xl',
  subtitle,
  ctaPrimary,
  ctaSecondary,
  image = DEFAULT_IMAGE,
}: HeroProps) {
  const labelRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const subtitleRef = useRef<HTMLParagraphElement>(null)
  const ctasRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const items = [
      { ref: labelRef, delay: 0 },
      { ref: titleRef, delay: 0.15 },
      { ref: subtitleRef, delay: 0.3 },
      { ref: ctasRef, delay: 0.45 },
    ]
    items.forEach(({ ref, delay }) => {
      if (ref.current) {
        gsap.fromTo(
          ref.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.7, delay }
        )
      }
    })
  }, [])

  return (
    <section
      id="hero"
      className="pt-20 [@media(min-width:560px)_and_(min-aspect-ratio:23/20)]:pt-[var(--header-h)]"
      style={
        {
          background: 'var(--gradient-hero)',
          '--header-h': HEADER_H,
          '--photo-h': 'calc(100svh - var(--header-h))',
          '--hero-cols':
            'minmax(calc(var(--photo-h) * 0.68), clamp(calc(var(--photo-h) * 0.68), 50%, calc(var(--photo-h) * 1.2))) 1fr',
        } as CSSProperties
      }
    >
      {/* RTL: the first child (photo) sits right in two columns, on top in one. Full bleed (no max-width), so the photo touches the screen edge. */}
      <div className="[@media(min-width:560px)_and_(min-aspect-ratio:23/20)]:grid [@media(min-width:560px)_and_(min-aspect-ratio:23/20)]:min-h-[var(--photo-h)] [@media(min-width:560px)_and_(min-aspect-ratio:23/20)]:grid-cols-[var(--hero-cols)]">
        {/* Photo column (right in RTL), full bleed. The sticky box is a wrapper: next/image fill
            needs its direct parent relative, absolute or fixed. */}
        <div className="h-[max(60vh,80vw)] w-full [@media(min-width:560px)_and_(min-aspect-ratio:23/20)]:sticky [@media(min-width:560px)_and_(min-aspect-ratio:23/20)]:top-[var(--header-h)] [@media(min-width:560px)_and_(min-aspect-ratio:23/20)]:h-[var(--photo-h)] [@media(min-width:560px)_and_(min-aspect-ratio:23/20)]:self-start">
          <div className="relative h-full w-full">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority
              // Cover fills the box's width in both layouts (see the comment above Hero). Two
              // columns: half the screen, clamped to 0.68-1.2 x (screen height - 85px header). One
              // column: the full width. The " 50vw" (after a space) also keeps next/image's small
              // srcset candidates: it trims them by the smallest "Nvw" in sizes, and only reads a
              // value that follows a space, so one written as max(50vw, ...) was ignored.
              sizes="(min-width: 560px) and (min-aspect-ratio: 23/20) clamp(calc((100vh - 85px) * 0.68), 50vw, calc((100vh - 85px) * 1.2)), 100vw"
              className="object-cover photo-grade"
              style={{ objectPosition: image.objectPosition ?? '50% 25%' }}
            />
          </div>
        </div>

        {/* Text column (left in RTL). In two columns a size container, for the title's cqw cap. */}
        <div className="flex flex-col justify-center text-right px-6 py-10 [@media(min-width:560px)_and_(min-aspect-ratio:23/20)]:[container-type:inline-size] [@media(min-width:1024px)_and_(min-aspect-ratio:23/20)]:px-12">
          {label && (
            <div className="mb-6" ref={labelRef}>
              <Badge>{label}</Badge>
            </div>
          )}
          {/* Subtitle close under the title. The ink gap is the title's space below its letters
              (about 0.17em at line-height 1), the margin, and the subtitle's space above its
              letters (about 6px, text-lg at every size). The margin adds 0.05em and takes the 6px
              (0.375rem) back, so the gap is about 0.22 of the title size: 16px under a 72px title,
              11px under a 48px one. This assumes no descender (ק ן ך ף ץ) on the title's last line:
              one reaches about 2px below the box and would nearly touch the subtitle, so raise the
              margin for such a title. */}
          <h1
            ref={titleRef}
            className={`font-rubik ${titleClassName} font-black text-gold-bright mb-[calc(0.05em-0.375rem)] whitespace-pre-line text-pretty`}
          >
            {/* Two columns: at most 24cqw, so the longest word fits the column; 1em (the
                titleClassName size) wherever that is smaller, as on desktops. */}
            <span className="block [@media(min-width:560px)_and_(min-aspect-ratio:23/20)]:[font-size:min(1em,24cqw)]">
              {title}
            </span>
          </h1>
          {/* Inset by a tenth of the default title size (text-5xl md:text-7xl), so its right edge sits
              a few px inside the heavy title's instead of flush with it or past it. */}
          <p
            ref={subtitleRef}
            className="font-rubik text-lg text-cream mb-8 max-w-xl ms-[0.3rem] md:ms-[0.45rem]"
          >
            {subtitle}
          </p>
          <div ref={ctasRef} className="flex flex-col sm:flex-row gap-4 justify-start items-stretch sm:items-center">
            {ctaPrimary && (
              <Button variant="primary" size="lg" href={ctaPrimary.href}>
                {ctaPrimary.text}
              </Button>
            )}
            {ctaSecondary && (
              <Button variant="secondary" size="lg" href={ctaSecondary.href}>
                {ctaSecondary.text}
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
