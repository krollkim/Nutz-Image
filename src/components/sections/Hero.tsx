'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { gsap } from '@/lib/gsap'

interface HeroImage {
  src: string
  alt: string
  /**
   * object-position for the cover crop. Below lg the box is 100vw x 60vh (wider than the
   * portrait photos, so this picks the y window); from lg it is 50vw x 100vh, and the fixed
   * header (85px, 92% opaque) covers its top. The x value only matters on tall lg screens
   * (1024x1366), where the box is narrower than the photo. Defaults to '50% 25%'.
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
  objectPosition: '50% 25%',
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
      className="pt-20 lg:pt-0 lg:h-screen"
      style={{ background: 'var(--gradient-hero)' }}
    >
      {/* RTL: first child (image) sits right, text sits left on desktop. Mobile: image on top. Full-bleed grid (no max-width) so image touches screen edge. */}
      <div className="lg:grid lg:grid-cols-2 lg:h-full">
        {/* Image column (right in RTL) — full-bleed, edge-to-edge */}
        <div className="relative h-[60vh] lg:h-full w-full">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            priority
            // lg starts at 1024px (two columns). There the box is 50vw x 100vh, so on tall screens
            // (1024x1366) cover is height-bound and draws the photo 100vh x (w/h) wide: 68vh covers
            // the portrait photos used here (w/h up to 0.68). Below lg cover is width-bound: 100vw.
            sizes="(min-width: 1024px) max(50vw, 68vh), 100vw"
            className="object-cover photo-grade"
            style={{ objectPosition: image.objectPosition ?? '50% 25%' }}
          />
        </div>

        {/* Text column (left in RTL) */}
        <div className="flex flex-col justify-center text-right px-6 py-10 lg:px-12 lg:py-0">
          {label && (
            <div className="mb-6" ref={labelRef}>
              <Badge>{label}</Badge>
            </div>
          )}
          <h1
            ref={titleRef}
            className={`font-rubik ${titleClassName} font-black text-gold-bright mb-6 whitespace-pre-line text-pretty`}
          >
            {title}
          </h1>
          <p
            ref={subtitleRef}
            className="font-rubik text-lg text-cream mb-8 max-w-xl"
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
