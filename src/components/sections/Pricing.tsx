'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import SectionLabel from '@/components/ui/SectionLabel'
import Button from '@/components/ui/Button'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { ScrollTrigger } from '@/lib/gsap'
import { plans, tiers, formatPrice, type Plan } from '@/data/pricing'

/*
 * One story, two layouts, sharing one open plan (resizing across lg keeps the selection).
 * Plans run top to bottom: key (Power-Up) -> product (NUTZ 90 DAYS) -> continue (180 / 360),
 * exactly one is open at a time (no close-all), and the open plan's dot on the trunk grows and
 * holds the squirrel, so the squirrel jumps to whichever plan is opened.
 *
 * Below lg, "climbing the tree" (design 1b): one trunk on the right (RTL start side) and one
 * accordion row per plan.
 * From lg, "trunk + panel" (design 2a): the plan list on the right with the trunk as the
 * divider along its left edge, and one big detail panel on the left for the open plan.
 *
 * Geometry (keep in sync):
 * - 1b: the trunk is 6px wide at right-6, so its centre is 27px from the list's right edge;
 *   every row starts with a 54px dot column (centre 27px). Group labels are indented 62px to
 *   line up with the cards.
 * - 2a: the trunk is 6px wide at left 29px, so its centre is 32px from the list's left edge;
 *   every row ends with a 64px dot column (centre 32px) after a 12px gap, so group labels are
 *   indented 76px from the left.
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

/** Group label above the first plan of each tier (undefined for the other plans). */
const groupAt = plans.map((p, i) =>
  i === 0 || plans[i - 1].tier !== p.tier ? tiers.find((t) => t.id === p.tier) : undefined
)

function CheckIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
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

/*
 * Desktop (2a) titles are Bebas with the Hebrew in Rubik, like the design's 'Bebas Neue','Rubik'
 * stack. A var(--font-bebas), var(--font-rubik) stack can't do it: next/font's Bebas fallback
 * face (local Arial) catches the Hebrew before Rubik. So each Hebrew run gets its own Rubik
 * span, with line-height 0 so it doesn't grow the Bebas line box (as glyph fallback wouldn't).
 */
function MixedTitle({ text }: { text: string }) {
  return (
    <>
      {text.split(/([\u0590-\u05FF]+)/).map((part, idx) =>
        idx % 2 ? (
          <span key={idx} className="font-rubik leading-[0]">
            {part}
          </span>
        ) : (
          part
        )
      )}
    </>
  )
}

/** Desktop trunk dot: 18px, 24px for the main product, 58px with the squirrel when open. */
function DesktopDot({ open, main }: { open: boolean; main: boolean }) {
  const tone = open
    ? 'h-[58px] w-[58px] bg-warm-lift shadow-[0_0_0_3px_var(--color-amber),0_0_0_8px_var(--color-bg)]'
    : `${main ? 'h-6 w-6' : 'h-[18px] w-[18px]'} bg-amber shadow-[0_0_0_5px_var(--color-bg)]`

  return (
    <div aria-hidden="true" className="flex w-16 flex-none justify-center">
      <div
        className={`relative flex items-end justify-center overflow-hidden rounded-full transition-all duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none ${tone}`}
      >
        {open && (
          <Image
            src="/images/mascot/super-avatar.png"
            alt=""
            width={60}
            height={60}
            className="h-[60px] w-[60px] max-w-none shrink-0 object-cover object-[50%_10%]"
          />
        )}
      </div>
    </div>
  )
}

function DesktopRow({
  plan,
  open,
  onOpen,
}: {
  plan: Plan
  open: boolean
  onOpen: () => void
}) {
  const main = plan.tier === 'product'

  return (
    <div className="flex items-center gap-3">
      <h4 className="min-w-0 flex-1">
        {/* leading-[normal]: the design's buttons keep the browser default, not the page's 1.55 */}
        <button
          type="button"
          id={`pricing-d-${plan.id}-header`}
          aria-expanded={open}
          aria-controls="pricing-detail"
          onClick={onOpen}
          className={`flex w-full items-center justify-between gap-3.5 rounded-card border px-[22px] py-[18px] text-right leading-[normal] text-text-primary transition-[background-color,border-color] duration-[250ms] ease-[ease] motion-reduce:transition-none ${
            open ? 'cursor-default border-amber bg-warm-lift' : 'border-transparent bg-surface hover:bg-warm-lift'
          }`}
        >
          <span className="flex min-w-0 flex-col gap-[3px]">
            <span dir="ltr" className="self-start font-bebas text-[15px] tracking-[0.06em] text-amber">
              {plan.label}
            </span>
            <span
              className={`font-bebas font-bold leading-[1.1] [font-synthesis:none] ${
                main ? 'text-[32px] text-gold-bright' : 'text-[20px]'
              }`}
            >
              <MixedTitle text={plan.title} />
            </span>
          </span>
          <span className="flex flex-none items-baseline gap-1">
            <span className={`font-bebas text-[30px] ${main ? 'text-amber' : ''}`}>
              {formatPrice(plan.price)}
            </span>
            <span className="text-[12px] text-muted">{plan.currency}</span>
          </span>
        </button>
      </h4>
      <DesktopDot open={open} main={main} />
    </div>
  )
}

/** The open plan in full. Sizes are the design's from xl, scaled down for lg. */
function DetailPanel({ plan }: { plan: Plan }) {
  const main = plan.tier === 'product'
  // As in the design: Power-Up shows the key tier's pitch, the product its subtitle, 180/360 nothing.
  const sub =
    plan.tier === 'key' ? tiers.find((t) => t.id === plan.tier)?.description : main ? plan.subtitle : undefined

  return (
    <div
      id="pricing-detail"
      role="region"
      aria-labelledby="pricing-detail-title"
      className={`relative overflow-hidden rounded-[22px] border bg-chocolate transition-[border-color,box-shadow] duration-300 ease-[ease] motion-reduce:transition-none ${
        main ? 'border-amber shadow-[0_0_80px_rgba(212,162,78,0.14)]' : 'border-border-color'
      }`}
    >
      <div className="relative flex min-h-[200px] items-end justify-between gap-4 border-b border-border-color bg-[radial-gradient(120%_140%_at_80%_0%,var(--bg-warm-lift)_0%,var(--color-chocolate)_60%)] px-8 pb-6 pt-8 xl:gap-6 xl:px-11 xl:pb-8 xl:pt-10">
        <div className="relative z-[1] flex flex-col gap-2">
          <span dir="ltr" className="self-start font-bebas text-[16px] tracking-[0.08em] text-amber xl:text-[18px]">
            {plan.label}
          </span>
          <h3
            id="pricing-detail-title"
            className={`font-bebas text-[48px] font-extrabold leading-none [font-synthesis:none] xl:text-[64px] ${
              main ? 'text-gold-bright' : 'text-text-primary'
            }`}
          >
            <MixedTitle text={plan.title} />
          </h3>
          {sub && (
            <p className="max-w-[460px] text-pretty text-[16px] leading-[1.5] text-cream opacity-85 xl:text-[18px]">
              {sub}
            </p>
          )}
          <span className="mt-2 flex items-baseline gap-1.5">
            <span className="font-bebas text-[48px] leading-none text-amber xl:text-[64px]">
              {formatPrice(plan.price)}
            </span>
            <span className="text-[14px] text-muted xl:text-[16px]">{plan.currency}</span>
          </span>
        </div>
        {/* Bottom margin = the header's bottom padding, so the squirrel stands on the divider. */}
        {main && (
          <Image
            src="/images/mascot/super-avatar.png"
            alt=""
            width={230}
            height={230}
            className="-mb-6 -ml-3 h-[180px] w-auto max-w-none flex-none xl:-mb-8 xl:h-[230px]"
          />
        )}
      </div>

      <div className="flex flex-col gap-6 px-8 pb-8 pt-7 xl:gap-7 xl:px-11 xl:pb-10 xl:pt-8">
        {plan.steps && plan.steps.length > 0 && (
          <ol aria-label="שלבי התהליך" className="grid grid-cols-5 gap-2 xl:gap-3">
            {plan.steps.map((step, idx) => (
              <li key={step} className="flex flex-col gap-2 rounded-[14px] bg-surface p-3 xl:p-4">
                <span aria-hidden="true" className="font-bebas text-[26px] leading-none text-flame xl:text-[30px]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-pretty text-[14px] leading-[1.4] xl:text-[15px]">{step}</span>
              </li>
            ))}
          </ol>
        )}

        {/* Two content-width columns: four features sit 2+2 (a wrapping row left the fourth alone
            on a second line), and one or two still sit side by side as before. */}
        {plan.features.length > 0 && (
          <ul className="grid grid-cols-[repeat(2,minmax(0,max-content))] gap-x-6 gap-y-3 xl:gap-x-8 xl:gap-y-3.5">
            {plan.features.map((feature) => (
              <li key={feature} className="flex items-center gap-2.5 text-[16px] xl:text-[17px]">
                <CheckIcon size={18} />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center gap-4">
          {plan.recommendation && (
            <p className="flex-1 rounded-[14px] bg-warm-lift px-4 py-3 text-[15px] xl:px-5 xl:py-4 xl:text-[16px]">
              {plan.recommendation}
            </p>
          )}
          <Button
            variant="primary"
            size="lg"
            href={contactHref(plan.id)}
            className="flex min-w-[220px] flex-none justify-center xl:min-w-[260px]"
          >
            בחר מסלול<span className="sr-only"> {plan.title}</span>
          </Button>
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

  // Desktop rows don't move when the panel swaps, so no pin; the panel's height still changes.
  const selectPlan = (id: string) => {
    if (id === openId) return
    setOpenId(id)
    scheduleRefresh()
  }

  const openPlanData = plans.find((p) => p.id === openId) ?? plans[0]

  return (
    <section id="pricing" className="py-20 bg-bg scroll-mt-8">
      <div className="max-w-xl lg:max-w-6xl mx-auto px-4">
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
          {/* 1b, below lg */}
          <div className="relative flex flex-col gap-3 lg:hidden">
            {/* Trunk */}
            <span
              aria-hidden="true"
              className="absolute top-2.5 bottom-2.5 right-6 w-1.5 rounded-full bg-[rgba(212,162,78,0.28)]"
            />

            {plans.map((plan, idx) => {
              const tier = groupAt[idx]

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

          {/* 2a, from lg. 15px / 1.55 is the design's base, inherited where it sets no size. */}
          <div className="hidden items-start gap-8 text-[15px] leading-[1.55] lg:grid lg:grid-cols-[clamp(380px,34.375vw,440px)_minmax(0,1fr)] xl:grid-cols-[440px_minmax(0,1fr)] xl:gap-10">
            <div className="relative flex flex-col gap-3">
              {/* Trunk */}
              <span
                aria-hidden="true"
                className="absolute bottom-3 left-[29px] top-3 w-1.5 rounded-full bg-[rgba(212,162,78,0.28)]"
              />

              {plans.map((plan, idx) => {
                const tier = groupAt[idx]

                return (
                  <Fragment key={plan.id}>
                    {tier && (
                      <div className="ml-[76px] flex flex-col gap-1.5 pt-2.5">
                        <h3 className="text-[14px] font-bold tracking-[0.04em] text-amber">{tier.label}</h3>
                        {tier.description && (
                          <p className="text-pretty text-[14px] leading-[1.6] text-muted">{tier.description}</p>
                        )}
                      </div>
                    )}
                    <DesktopRow
                      plan={plan}
                      open={plan.id === openId}
                      onOpen={() => selectPlan(plan.id)}
                    />
                  </Fragment>
                )
              })}
            </div>

            <DetailPanel plan={openPlanData} />
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
