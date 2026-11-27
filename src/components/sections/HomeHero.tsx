'use client'

import { Fragment, useEffect, useRef, type CSSProperties } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { gsap } from '@/lib/gsap'

/*
 * Home page hero, layout 3C (Claude Design "Hero 3C.html", approved as the hero-3c.html test page).
 * Only the home page uses it; about / method / results keep Hero.tsx.
 *
 * Header offset: Header.tsx is fixed and covers the top of the page, and Liav's feet sit near the
 * top of the photo, so the section starts below it. The header is the 52px logo + py-4 + a 1px
 * border-b (85px at the default root size); written in the same units so it also tracks the a11y
 * widget's text size, which changes the rem part.
 *
 * Desktop (lg+, two columns): the grid is the screen height below the header, clamped to
 * 640-920px (a min-height, so content can still grow it). RTL, so the first column (photo) is on
 * the right: 42% of the width, but never wider than 0.95 x the grid height, so on very wide or
 * short screens the visible part of the 720x1280 photo still runs from the feet (~y88) down past
 * the hands and the top rail of the bars (~y800). object-position 50% 15% keeps both in frame.
 * Landscape screens from 640px wide (tablets, phones on their side) get the same two columns:
 * each lg: class is repeated with a [@media(min-width:640px)_and_(orientation:landscape)] variant
 * (a raw screen in tailwind.config would switch off the max-* variants used here).
 *
 * Mobile (below lg otherwise): photo on top, always full width, 4:5 but at most max(75svh, 100vw)
 * tall. When 75svh is the smaller value (tablets, where Safari's toolbars also shrink svh) the box
 * goes square instead of narrowing, so there are no side bands and cover keeps the feet-to-bars
 * window (a square box shows y 84-804 of 1280). Same object-position.
 *
 * Outlined NUTZ: its size is in cqw of the text column (the size container), kept in --ghost-fs
 * so the brand row can use the same value. It is also capped by the screen height
 * (70svh - 9rem, so the cap follows the a11y text size): on short laptop screens the letters
 * shrink so the buttons stay above the fold, and on landscape phones (844x390, 932x430, 740x360)
 * the cap drops them to the floor; on taller screens the cqw value is the smaller one. No
 * breakpoint, so there is no jump.
 *
 * The story starts --under-base below the letters' baseline (the flat bottoms of N, T, Z), with
 * no runtime measuring: Bebas Neue has ascent 0.95em and descent 0.35em, so at line-height 1 the
 * baseline sits 0.8em below the top of the line box. Brand row min-height = 0.8 x font size
 * - 8px (ghost top) + --under-base - --g1-gap (the flex gap under the row) - top padding. A
 * taller row (large a11y text) pushes the content down instead of overlapping the letters.
 * Leftover height goes below the buttons, not between the blocks.
 * - Two columns (lg, landscape): 56cqw with a 200px floor, label at the top of the letters,
 *   story 16px under the baseline, 16px gap.
 * - One column (phones, portrait tablets): three groups (label + service, story, h1) 28px apart.
 *   Smaller letters: 48.5cqw (their ink is about three quarters of the content width) with a
 *   169px floor, the size that fits a two-line service row; story 12px under the baseline. On
 *   phones the row is bottom aligned, so spare height goes above the label (inside the letters),
 *   not between the groups. From 600px wide (portrait tablets, the iPad mini's 744 included;
 *   letters 270px and up) it is top aligned, so the label sits at the top of the letters as on
 *   desktop instead of sinking toward their baseline. Phones in portrait are all below 600; the
 *   two-column layouts (lg, landscape from 640) were already top aligned.
 */
const HEADER_H = 'calc(52px + 2rem + 1px)'

const btnBase =
  'box-border flex-none cursor-pointer rounded-pill text-center no-underline font-rubik font-bold text-[1.0625rem] [transition:filter_0.2s,background_0.2s] max-md:w-full'

interface HomeHeroProps {
  label: string
  service: string
  story: { muted: string; bold: string; lead: string; name: string }
  /** "\n" marks the line break. */
  title: string
  ctaPrimary: { text: string; href: string }
  ctaSecondary: { text: string; href: string }
}

export default function HomeHero({
  label,
  service,
  story,
  title,
  ctaPrimary,
  ctaSecondary,
}: HomeHeroProps) {
  const topRef = useRef<HTMLDivElement>(null)
  const storyRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const ctasRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {})
    // Checked a frame later: AccessibilityWidget restores a saved a11y-no-motion class in its own
    // mount effect, which runs after this one.
    const raf = requestAnimationFrame(() => {
      if (
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.classList.contains('a11y-no-motion')
      ) {
        return
      }
      ctx.add(() => {
        ;[topRef, storyRef, titleRef, ctasRef].forEach((ref, i) => {
          if (ref.current) {
            gsap.fromTo(
              ref.current,
              { opacity: 0, y: 20 },
              { opacity: 1, y: 0, duration: 0.7, delay: i * 0.15 }
            )
          }
        })
      })
    })
    return () => {
      cancelAnimationFrame(raf)
      ctx.revert()
    }
  }, [])

  return (
    <section
      id="hero"
      className="overflow-hidden bg-[linear-gradient(160deg,#2e2012_0%,#120c08_70%)] pt-[var(--header-h)] font-rubik leading-[normal] text-[#f2e4cc]"
      style={{ '--header-h': HEADER_H } as CSSProperties}
    >
      <div
        className="grid grid-cols-[1fr] lg:min-h-[var(--hero-h)] lg:grid-cols-[var(--hero-cols)] [@media(min-width:640px)_and_(orientation:landscape)]:min-h-[var(--hero-h)] [@media(min-width:640px)_and_(orientation:landscape)]:grid-cols-[var(--hero-cols)]"
        style={
          {
            '--hero-h': 'clamp(640px, calc(100svh - var(--header-h)), 920px)',
            '--hero-cols': 'min(42%, calc(var(--hero-h) * 0.95)) 1fr',
          } as CSSProperties
        }
      >
        {/* Photo (right in RTL; on top on mobile) */}
        {/* w-full: with an aspect-ratio and an auto width, the height cap would also narrow the box.
            max-h max(75svh, 100vw): never shorter than wide, so the box stays between 4:5 and square */}
        <div className="relative aspect-[4/5] max-h-[max(75svh,100vw)] w-full min-w-0 overflow-hidden bg-[#24180d] lg:aspect-auto lg:max-h-none [@media(min-width:640px)_and_(orientation:landscape)]:aspect-auto [@media(min-width:640px)_and_(orientation:landscape)]:max-h-none">
          <Image
            src="/images/hero/hero-handstand.jpg"
            alt="ליאב ברודש בעמידת ידיים על מקבילים בחוף"
            fill
            priority
            quality={90}
            // Two columns: 42vw; in landscape below lg the box is at least 640px tall, so cover renders
            // the 9:16 photo at least 360px wide. One column: always 100vw.
            sizes="(min-width: 1024px) 42vw, (min-width: 640px) and (orientation: landscape) max(42vw, 360px), 100vw"
            className="object-cover photo-grade"
            style={{ objectPosition: '50% 15%' }}
          />
        </div>

        {/* Text (left in RTL). Size container for the outlined NUTZ; --ghost-fs resolves its cqw
            in the children, against this column. */}
        <div className="relative flex min-w-0 flex-col overflow-hidden px-[22px] pb-[36px] pt-[var(--pad-t)] [--ghost-fs:clamp(169px,min(48.5cqw,calc(70svh-9rem)),620px)] [--g1-gap:28px] [--under-base:12px] [--pad-t:36px] [container-type:inline-size] lg:px-[clamp(22px,4vw,52px)] lg:pb-[clamp(40px,5vw,56px)] lg:[--pad-t:clamp(36px,5vw,56px)] lg:[--ghost-fs:clamp(200px,min(56cqw,calc(70svh-9rem)),620px)] lg:[--g1-gap:16px] lg:[--under-base:16px] [@media(min-width:640px)_and_(orientation:landscape)]:px-[clamp(22px,4vw,52px)] [@media(min-width:640px)_and_(orientation:landscape)]:pb-[clamp(40px,5vw,56px)] [@media(min-width:640px)_and_(orientation:landscape)]:[--pad-t:clamp(36px,5vw,56px)] [@media(min-width:640px)_and_(orientation:landscape)]:[--ghost-fs:clamp(200px,min(56cqw,calc(70svh-9rem)),620px)] [@media(min-width:640px)_and_(orientation:landscape)]:[--g1-gap:16px] [@media(min-width:640px)_and_(orientation:landscape)]:[--under-base:16px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[-18px] top-[-8px] font-bebas leading-none tracking-[0.02em] text-transparent [direction:ltr] [font-size:var(--ghost-fs)]"
            style={{ WebkitTextStroke: '2px rgba(214, 162, 78, 0.22)' }}
          >
            NUTZ
          </div>

          <div className="relative flex w-full max-w-[600px] flex-1 flex-col gap-[var(--g1-gap)]">
            <div
              ref={topRef}
              className="flex flex-wrap content-end items-baseline gap-x-[16px] gap-y-[4px] min-[600px]:content-start"
              style={{ minHeight: 'calc(var(--ghost-fs) * 0.8 - 8px + var(--under-base) - var(--g1-gap) - var(--pad-t))' }}
            >
              <span className="font-bebas text-[1.375rem] tracking-[0.14em] text-[#d6a24e] [direction:ltr] [unicode-bidi:isolate]">
                {label}
              </span>
              <span className="text-[0.875rem] leading-[1.5] text-[#a8937a]">{service}</span>
            </div>

            <div className="flex flex-col gap-[28px]">
              <div
                ref={storyRef}
                className="flex flex-col leading-[1.3] [font-size:clamp(1.125rem,1.8vw,1.375rem)]"
              >
                <span className="text-[#a8937a]">
                  {story.muted} <b className="font-extrabold text-[#f3c46e]">{story.bold}</b>
                </span>
                <span>
                  {story.lead} <span className="font-bebas text-[1.2em] text-[#d6a24e]">{story.name}</span>.
                </span>
              </div>

              <h1
                ref={titleRef}
                className="m-0 font-black leading-[1.05] text-[#f0dcb0] [font-size:clamp(2.125rem,9vw,2.75rem)] lg:[font-size:clamp(2.125rem,4.4vw,3.375rem)] [@media(min-width:640px)_and_(orientation:landscape)]:[font-size:clamp(2.125rem,4.4vw,3.375rem)]"
              >
                {title.split('\n').map((line, i) => (
                  <Fragment key={i}>
                    {i > 0 && <br />}
                    {line}
                  </Fragment>
                ))}
              </h1>

              <div ref={ctasRef} className="flex flex-wrap gap-[14px] max-md:flex-col">
                <Link
                  href={ctaPrimary.href}
                  className={`${btnBase} border-0 bg-[linear-gradient(90deg,#b9601f,#e9a043)] px-[34px] py-[17px] text-[#1b120b] hover:[filter:brightness(1.08)]`}
                >
                  {ctaPrimary.text}
                </Link>
                <Link
                  href={ctaSecondary.href}
                  className={`${btnBase} border border-solid border-[#5a4122] bg-[rgba(18,12,8,0.5)] px-[30px] py-[17px] text-[#f2e4cc] hover:bg-[#24180f]`}
                >
                  {ctaSecondary.text}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
