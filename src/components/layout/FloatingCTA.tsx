'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Button from '@/components/ui/Button'

/**
 * Hidden while any of these is in view (two-way, no latch: scrolling back hides it again):
 * - hero: it has its own CTA;
 * - site-footer: it has its own CTA;
 * - apply: the form embedded on the home page, so the pill doesn't cover "שלח מועמדות";
 * - start-cta: the HowToStart CTA row, whose "הגשת מועמדות" jumps to that form (two identical pills,
 *   two destinations, otherwise);
 * - results-cta: the home Testimonials CTA row, which has its own "הגשת מועמדות".
 * Ids missing on a page are skipped.
 */
const HIDE_WHILE_VISIBLE = ['hero', 'site-footer', 'apply', 'start-cta', 'results-cta']

export default function FloatingCTA() {
  const [isHidden, setIsHidden] = useState(true)
  // The layout (and this component) stays mounted across client-side navigations, so re-observe on
  // every route: otherwise the observers keep watching the previous page's elements.
  const pathname = usePathname()

  useEffect(() => {
    const targets = HIDE_WHILE_VISIBLE.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    )
    if (targets.length === 0) {
      setIsHidden(false)
      return
    }

    const visible = new Set<Element>()
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target)
          else visible.delete(entry.target)
        }
        setIsHidden(visible.size > 0)
      },
      { threshold: 0 }
    )
    targets.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [pathname])

  // `invisible` lands after the fade (visibility is in the transition), so the hidden pill is neither
  // tappable nor reachable with Tab. pointer-events-none alone lost to pointer-events-auto in the CSS order.
  return (
    <div
      className={`md:hidden transition-[opacity,visibility] duration-300 ${
        isHidden ? 'opacity-0 invisible' : 'opacity-100 pointer-events-auto'
      }`}
    >
      <Button variant="primary" size="sm" href="/contact" className="px-6 py-2.5 text-base">
        הגשת מועמדות
      </Button>
    </div>
  )
}
