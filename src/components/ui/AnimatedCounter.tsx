'use client'

import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'

interface AnimatedCounterProps {
  to: number
  suffix?: string
  duration?: number
  className?: string
}

/**
 * Server HTML always holds the final value (`to` + suffix), so the number is
 * correct for crawlers and without JS. The count-up runs only on the client:
 * on mount we reset to 0, then animate up when the counter scrolls into view.
 */
export default function AnimatedCounter({
  to,
  suffix = '',
  duration = 2,
  className = '',
}: AnimatedCounterProps) {
  const counterRef = useRef<HTMLSpanElement>(null)
  const finalText = `${to}${suffix}`

  useEffect(() => {
    const element = counterRef.current
    if (!element) return

    // Respect reduced motion: keep the final value, skip the animation.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    element.textContent = `0${suffix}`
    const obj = { value: 0 }
    let tween: ReturnType<typeof gsap.to> | null = null

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        tween = gsap.to(obj, {
          value: to,
          duration,
          snap: { value: 1 },
          onUpdate() {
            element.textContent = Math.floor(obj.value) + suffix
          },
        })
        observer.disconnect()
      },
      { threshold: 0.5 }
    )

    observer.observe(element)

    return () => {
      observer.disconnect()
      tween?.kill()
      element.textContent = `${to}${suffix}`
    }
  }, [to, suffix, duration])

  return (
    <span ref={counterRef} className={className}>
      {finalText}
    </span>
  )
}
