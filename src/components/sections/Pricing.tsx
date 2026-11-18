import Image from 'next/image'
import SectionLabel from '@/components/ui/SectionLabel'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import StaggerReveal from '@/components/ui/StaggerReveal'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { plans, tiers, formatPrice, type Plan, type PlanTier } from '@/data/pricing'

/*
 * "Climbing the tree" layout: one vertical trunk (left edge in RTL) linking three tiers,
 * top to bottom: key (Power-Up) -> product (NUTZ 90 DAYS) -> continue (180 / 360).
 *
 * Trunk geometry (keep these in sync): the trunk wrapper has pl-10 / md:pl-20, the trunk
 * line is centred 20px / 40px from the wrapper's left edge, and every node is offset from
 * its <li> by -(gutter - trunk centre) - (node width / 2).
 */

const contactHref = (id: string) => `/contact?plan=${id}`

function TierNode({ tier }: { tier: PlanTier }) {
  const isProduct = tier === 'product'
  return (
    <span
      aria-hidden="true"
      className={`absolute top-[3px] left-[-27px] h-3.5 w-3.5 rounded-full border-2 md:top-px md:left-[-49px] md:h-[18px] md:w-[18px] ${
        isProduct
          ? 'border-flame bg-flame shadow-[0_0_0_5px_rgba(224,123,45,0.2)]'
          : 'border-amber bg-bg'
      }`}
    />
  )
}

function PlanCard({ plan }: { plan: Plan }) {
  return (
    <Card className="flex h-full flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-bebas text-sm tracking-wider text-amber">
            {/* LTR isolate: "180 DAYS" would otherwise render as "DAYS 180" in RTL */}
            <span dir="ltr">{plan.label}</span>
          </p>
          <h4 className="font-rubik text-base font-bold leading-snug text-text-primary">
            {plan.title}
          </h4>
          <p className="mt-1 font-rubik text-sm text-muted">{plan.subtitle}</p>
        </div>
        <p className="shrink-0 whitespace-nowrap">
          <span className="font-bebas text-3xl leading-none text-cream">
            {formatPrice(plan.price)}
          </span>{' '}
          <span className="font-rubik text-xs text-muted">{plan.currency}</span>
        </p>
      </div>

      <div className="flex flex-1 flex-wrap items-end justify-between gap-4">
        {plan.features.length > 0 && (
          <ul className="self-start space-y-1.5 font-rubik text-sm text-cream">
            {plan.features.map((feature) => (
              <li key={feature} className="flex gap-2">
                <span aria-hidden="true" className="text-amber">
                  ✓
                </span>
                {feature}
              </li>
            ))}
          </ul>
        )}
        <Button
          variant="secondary"
          size="sm"
          href={contactHref(plan.id)}
          className="inline-block shrink-0 whitespace-nowrap"
        >
          בחר מסלול<span className="sr-only"> {plan.title}</span>
        </Button>
      </div>
    </Card>
  )
}

function ProductCard({ plan }: { plan: Plan }) {
  const stepsId = `plan-${plan.id}-steps`
  const includesId = `plan-${plan.id}-includes`

  return (
    <article className="relative overflow-hidden rounded-card border border-flame bg-gradient-hero p-6 shadow-[0_0_60px_rgba(224,123,45,0.18)] sm:p-8 md:p-10">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-cta" />

      <div className="grid gap-8 md:grid-cols-2 md:grid-rows-[auto_1fr] md:gap-x-10">
        {/* Title + price (right column on desktop) */}
        <div className="md:col-start-1 md:row-start-1">
          <h4 className="whitespace-nowrap font-bebas text-5xl leading-none tracking-wide text-gold-bright lg:text-6xl">
            {plan.title}
          </h4>
          <p className="mt-2 font-rubik text-lg font-bold text-text-primary md:text-xl">
            {plan.subtitle}
          </p>
          <p className="mt-6 flex items-baseline gap-2">
            <span className="font-bebas text-6xl leading-none text-amber md:text-7xl">
              {formatPrice(plan.price)}
            </span>
            <span className="font-rubik text-base text-muted">{plan.currency}</span>
          </p>
        </div>

        {/* Process + inclusions (left column on desktop) */}
        <div className="space-y-6 md:col-start-2 md:row-span-2 md:row-start-1">
          {plan.steps && plan.steps.length > 0 && (
            <div>
              <p id={stepsId} className="mb-3 font-rubik text-sm font-bold tracking-wider text-amber">
                התהליך
              </p>
              <ol aria-labelledby={stepsId} className="space-y-2.5">
                {plan.steps.map((step, idx) => (
                  <li key={step} className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] font-bebas text-base text-flame"
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-rubik text-text-primary">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {plan.features.length > 0 && (
            <div className="border-t border-[var(--border-subtle)] pt-5">
              <p id={includesId} className="mb-2 font-rubik text-sm font-bold tracking-wider text-amber">
                כולל
              </p>
              <ul
                aria-labelledby={includesId}
                className="flex flex-wrap gap-x-5 gap-y-1.5 font-rubik text-sm text-cream"
              >
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <span aria-hidden="true" className="text-amber">
                      ✓
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Recommendation + CTA (under the price on desktop, last on mobile) */}
        <div className="space-y-4 md:col-start-1 md:row-start-2 md:self-end">
          {plan.recommendation && (
            <p className="font-rubik text-sm font-medium text-gold-bright">{plan.recommendation}</p>
          )}
          <Button
            variant="primary"
            size="lg"
            href={contactHref(plan.id)}
            className="flex w-full justify-center md:inline-flex md:w-auto"
          >
            בחר מסלול<span className="sr-only"> {plan.title}</span>
          </Button>
        </div>
      </div>
    </article>
  )
}

export default function Pricing() {
  return (
    <section id="pricing" className="py-20 bg-bg scroll-mt-8">
      <div className="max-w-4xl mx-auto px-4">
        <ScrollReveal className="mb-14">
          <SectionLabel>CHOOSE YOUR PATH</SectionLabel>
          <h2 className="font-rubik text-4xl md:text-5xl font-black text-text-primary mt-4 mb-4">
            בחר את המסלול שלך
          </h2>
          <p className="font-rubik text-muted max-w-2xl">
            מתחילים בפגישת POWERUP, נכנסים לתהליך{' '}
            <span className="whitespace-nowrap">NUTZ 90 DAYS</span>, וממשיכים לטפס.
          </p>
        </ScrollReveal>

        <div className="relative pl-10 md:pl-20">
          {/* Trunk */}
          <span
            aria-hidden="true"
            className="absolute top-2 bottom-0 left-[18px] w-1 rounded-full bg-gradient-to-b from-[rgba(212,162,78,0.35)] via-[rgba(224,123,45,0.6)] to-[rgba(212,162,78,0.05)] md:left-[38px]"
          />

          <ol className="space-y-14 md:space-y-16">
            {tiers.map((tier) => {
              const tierPlans = plans.filter((plan) => plan.tier === tier.id)
              const isProduct = tier.id === 'product'

              return (
                <li key={tier.id} className="relative">
                  <TierNode tier={tier.id} />

                  <ScrollReveal className="mb-5">
                    <h3 className="font-rubik text-sm font-bold tracking-wider text-amber">
                      {tier.label}
                    </h3>
                    {tier.description && (
                      <p className="mt-2 max-w-2xl font-rubik text-muted">{tier.description}</p>
                    )}
                  </ScrollReveal>

                  {isProduct ? (
                    <div className="relative">
                      {/* Mascot on the trunk, beside the main product */}
                      <div
                        aria-hidden="true"
                        className="absolute top-10 left-[-38px] h-9 w-9 overflow-hidden rounded-full border-2 border-flame bg-warm-lift md:left-[-72px] md:h-16 md:w-16"
                      >
                        <Image
                          src="/images/mascot/pointing-avatar.png"
                          alt=""
                          width={128}
                          height={128}
                          className="h-full w-full scale-125 object-cover object-top"
                        />
                      </div>
                      {tierPlans.map((plan) => (
                        <ScrollReveal key={plan.id}>
                          <ProductCard plan={plan} />
                        </ScrollReveal>
                      ))}
                    </div>
                  ) : (
                    <StaggerReveal columns={2} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {tierPlans.map((plan) => (
                        <PlanCard key={plan.id} plan={plan} />
                      ))}
                    </StaggerReveal>
                  )}
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
