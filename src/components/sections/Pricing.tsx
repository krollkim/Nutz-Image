'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import SectionLabel from '@/components/ui/SectionLabel'
import Button from '@/components/ui/Button'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { ScrollTrigger } from '@/lib/gsap'
import { plans, tiers, formatPrice, type Plan } from '@/data/pricing'

/*
 * "Climbing the tree" (design 1b): one trunk on the right (RTL start side) and one row per
 * plan, top to bottom: key (Power-Up) -> product (NUTZ 90 DAYS) -> continue (180 / 360).
 * Every row is an accordion item and exactly one is open at a time (no close-all). The open
 * row's dot grows and holds the squirrel, so the squirrel jumps to whichever row is opened.
 *
 * Geometry (keep in sync): the trunk is 6px wide at right-6, so its centre is 27px from the
 * list's right edge; every row starts with a 54px dot column (centre 27px). Group labels are
 * indented 62px to line up with the cards.
 */

const DEFAULT_OPEN_ID = '90-days'

/** Panel/dot transition is 300ms; give it a little slack before treating layout as settled. */
const SETTLE_MS = 350

/** Any of these from the user cancels the scroll pin, so it never fights their own scrolling. */
const USER_INPUT_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const

/** True when panels switch in (about) one frame: OS reduced motion or the site's a11y widget. */
function isInstantMotion() {
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.classList.contains('a11y-no-motion')
  )
}

const contactHref = (id: string) => `/contact?plan=${id}`

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 text-amber"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

/** Trunk dot: 16px, 22px for the main product, 50px with the squirrel when its row is open. */
function TrunkDot({ open, main }: { open: boolean; main: boolean }) {
  const tone = open
    ? 'h-[50px] w-[50px] border-flame bg-warm-lift'
    : main
      ? 'h-[22px] w-[22px] border-flame bg-flame'
      : 'h-4 w-4 border-amber bg-amber'

  return (
    <div aria-hidden="true" className="flex w-[54px] flex-none justify-center pt-2">
      <div
        className={`flex items-end justify-center overflow-hidden rounded-full border-2 shadow-[0_0_0_4px_var(--color-bg)] transition-all duration-300 motion-reduce:transition-none ${tone}`}
      >
        {open && (
          <Image
            src="/images/mascot/super-avatar.png"
            alt=""
            width={58}
            height={58}
            className="h-[58px] w-[58px] max-w-none shrink-0 object-cover object-[50%_10%]"
          />
        )}
      </div>
    </div>
  )
}

function PlanRow({
  plan,
  open,
  onOpen,
}: {
  plan: Plan
  open: boolean
  onOpen: (header: HTMLButtonElement) => void
}) {
  const main = plan.tier === 'product'
  const headerId = `pricing-${plan.id}-header`
  const panelId = `pricing-${plan.id}-panel`

  const cardTone = main
    ? 'border-flame bg-gradient-hero shadow-[0_0_40px_rgba(224,123,45,0.18)]'
    : open
      ? 'border-[var(--border-strong)] bg-warm-lift'
      : 'border-transparent bg-surface'

  return (
    <div className="relative flex items-start gap-2.5">
      <TrunkDot open={open} main={main} />

      <div
        className={`min-w-0 flex-1 overflow-hidden rounded-card border text-text-primary transition-colors duration-300 motion-reduce:transition-none ${cardTone}`}
      >
        <h4>
          <button
            type="button"
            id={headerId}
            aria-expanded={open}
            aria-controls={panelId}
            onClick={(event) => onOpen(event.currentTarget)}
            className={`flex w-full items-center justify-between gap-2.5 px-[18px] py-3.5 text-right focus-visible:outline-offset-[-2px] ${
              open ? 'cursor-default' : ''
            }`}
          >
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="font-bebas text-[13px] leading-none tracking-[0.12em] text-amber">
                {/* LTR isolate: "180 DAYS" would otherwise render as "DAYS 180" in RTL */}
                <span dir="ltr">{plan.label}</span>
              </span>
              <span
                className={
                  main
                    ? 'whitespace-nowrap font-bebas text-[28px] leading-none tracking-wide text-gold-bright'
                    : 'font-rubik text-[17px] font-bold leading-[1.15]'
                }
              >
                {plan.title}
              </span>
            </span>
            <span className="flex flex-none items-baseline gap-1">
              <span
                className={`font-bebas text-[26px] leading-none ${main ? 'text-amber' : 'text-cream'}`}
              >
                {formatPrice(plan.price)}
              </span>
              <span className="font-rubik text-[11px] opacity-75">{plan.currency}</span>
            </span>
          </button>
        </h4>

        {/* Closed panels stay in the DOM (SEO) but are invisible: out of the tab order and the a11y tree. */}
        <div
          id={panelId}
          role="region"
          aria-labelledby={headerId}
          className={`grid transition-[grid-template-rows,visibility] duration-300 motion-reduce:transition-none ${
            open ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="flex flex-col gap-2.5 px-[18px] pb-[18px] font-rubik">
              <p className="text-sm opacity-80">{plan.subtitle}</p>

              {plan.steps && plan.steps.length > 0 && (
                <ol
                  aria-label="שלבי התהליך"
                  className="flex flex-col gap-1.5 border-y border-[var(--border-subtle)] py-2.5"
                >
                  {plan.steps.map((step, idx) => (
                    <li key={step} className="flex items-baseline gap-2.5 text-sm">
                      <span
                        aria-hidden="true"
                        className="w-5 shrink-0 font-bebas text-base leading-none text-flame"
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              )}

              {plan.features.length > 0 && (
                <ul className="flex flex-col gap-2.5">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm">
                      <CheckIcon />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              )}

              {plan.recommendation && (
                <p className="rounded-xl bg-warm-lift px-3.5 py-2.5 text-[13px] leading-relaxed text-cream">
                  {plan.recommendation}
                </p>
              )}

              <Button
                variant={main ? 'primary' : 'secondary'}
                href={contactHref(plan.id)}
                className="flex w-full justify-center"
              >
                בחר מסלול<span className="sr-only"> {plan.title}</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Pricing() {
  const [openId, setOpenId] = useState(DEFAULT_OPEN_ID)
  const stopPin = useRef<(() => void) | null>(null)
  const refreshTimer = useRef<number | null>(null)
  const lastSwitchAt = useRef(-Infinity)

  useEffect(
    () => () => {
      stopPin.current?.()
      if (refreshTimer.current !== null) window.clearTimeout(refreshTimer.current)
    },
    []
  )

  // Row heights changed, so every ScrollTrigger below this section (FAQ, CTA reveals) was
  // measured against the old layout. Re-measure once the panels settle. A timeout (not
  // transitionend) also covers reduced motion, where there is no transition to end.
  const scheduleRefresh = () => {
    if (refreshTimer.current !== null) window.clearTimeout(refreshTimer.current)
    refreshTimer.current = window.setTimeout(() => {
      refreshTimer.current = null
      ScrollTrigger.refresh()
    }, SETTLE_MS)
  }

  // Keep the clicked header still while a panel above it collapses. Without this, a row below
  // the open one jumps up by the collapsed panel's height (often out of view).
  const pinHeader = (header: HTMLButtonElement) => {
    const instant = isInstantMotion()
    const startTop = header.getBoundingClientRect().top
    const until = performance.now() + SETTLE_MS
    // Instant motion: one correction once layout lands. Checked on two frames because the
    // a11y-no-motion class leaves a 0.001ms transition that lands one frame late.
    let framesLeft = 2
    let frame = 0
    let listening = false

    const stop = () => {
      cancelAnimationFrame(frame)
      if (listening) USER_INPUT_EVENTS.forEach((type) => window.removeEventListener(type, stop, true))
      if (stopPin.current === stop) stopPin.current = null
    }

    const step = () => {
      const drift = header.getBoundingClientRect().top - startTop
      if (drift !== 0) window.scrollBy({ top: drift, behavior: 'instant' })
      // Listen from the first frame on, so the click that started the pin doesn't cancel it.
      if (!listening) {
        USER_INPUT_EVENTS.forEach((type) =>
          window.addEventListener(type, stop, { capture: true, passive: true })
        )
        listening = true
      }
      const more = instant ? --framesLeft > 0 : performance.now() < until
      if (more) frame = requestAnimationFrame(step)
      else stop()
    }

    frame = requestAnimationFrame(step)
    stopPin.current = stop
  }

  const openPlan = (id: string, header: HTMLButtonElement) => {
    if (id === openId) return
    // Cancel any running pin before measuring, so the new start position is the real one.
    stopPin.current?.()

    const now = performance.now()
    const settling = now - lastSwitchAt.current < SETTLE_MS
    lastSwitchAt.current = now
    const openIsAbove =
      plans.findIndex((p) => p.id === openId) < plans.findIndex((p) => p.id === id)

    // Pin only when something above the header can move: the open panel is above it, or a
    // previous switch is still collapsing a panel (rapid clicks).
    if (openIsAbove || settling) pinHeader(header)
    setOpenId(id)
    scheduleRefresh()
  }

  return (
    <section id="pricing" className="py-20 bg-bg scroll-mt-8">
      <div className="max-w-xl mx-auto px-4">
        <ScrollReveal className="mb-12">
          <SectionLabel>CHOOSE YOUR PATH</SectionLabel>
          <h2 className="font-rubik text-4xl md:text-5xl font-black text-text-primary mt-4 mb-4">
            בחר את המסלול שלך
          </h2>
          <p className="font-rubik text-muted max-w-2xl">
            מתחילים בפגישת POWERUP, נכנסים לתהליך{' '}
            <span className="whitespace-nowrap">NUTZ 90 DAYS</span>, וממשיכים לטפס.
          </p>
        </ScrollReveal>

        <ScrollReveal>
          <div className="relative flex flex-col gap-3">
            {/* Trunk */}
            <span
              aria-hidden="true"
              className="absolute top-2.5 bottom-2.5 right-6 w-1.5 rounded-full bg-[rgba(212,162,78,0.28)]"
            />

            {plans.map((plan, idx) => {
              // Group label above the first plan of each tier.
              const tier =
                idx === 0 || plans[idx - 1].tier !== plan.tier
                  ? tiers.find((t) => t.id === plan.tier)
                  : undefined

              return (
                <Fragment key={plan.id}>
                  {tier && (
                    <div className="pr-[62px] pt-1.5">
                      <h3 className="font-rubik text-xs font-bold tracking-[0.12em] text-amber">
                        {tier.label}
                      </h3>
                      {tier.description && (
                        <p className="mt-1.5 font-rubik text-sm leading-relaxed text-muted">
                          {tier.description}
                        </p>
                      )}
                    </div>
                  )}
                  <PlanRow
                    plan={plan}
                    open={plan.id === openId}
                    onOpen={(header) => openPlan(plan.id, header)}
                  />
                </Fragment>
              )
            })}
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
