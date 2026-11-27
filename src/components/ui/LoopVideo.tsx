'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

interface LoopVideoProps {
  src: string
  poster: string
  /** Accessible name: what the video shows. */
  label: string
  /** Sizing for the frame (width / max-width). The frame itself is always 9:16. */
  className?: string
}

/** What the viewer chose with the button. 'auto' = nothing yet: play while in view, motion allowed. */
type Intent = 'auto' | 'play' | 'pause'

/** OS reduced motion, or the a11y widget's "stop animations" (it may set the class after mount). */
function motionOff() {
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.classList.contains('a11y-no-motion')
  )
}

/**
 * A muted, looping portrait (9:16) video that plays only while it is on screen.
 *
 * preload="none": nothing but the poster loads until it first plays, i.e. until it is about a
 * third visible. It pauses once it is fully out of view. With reduced motion (OS or the a11y
 * widget) it never starts by itself: the poster shows with the play button.
 * The pause/play button is required for motion that runs longer than 5 seconds (WCAG 2.2.2).
 */
export default function LoopVideo({ src, poster, label, className = '' }: LoopVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const intent = useRef<Intent>('auto')
  const inView = useRef(false)
  const [playing, setPlaying] = useState(false)

  /** Plays or pauses to match where the video is and what the viewer chose. */
  const sync = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    const want =
      inView.current &&
      (intent.current === 'play' || (intent.current === 'auto' && !motionOff()))
    if (want && video.paused) {
      video.muted = true
      // Rejected when the browser blocks it (e.g. iOS low power mode): it stays on the poster.
      video.play().catch(() => {})
    } else if (!want && !video.paused) {
      video.pause()
    }
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    // Starts once a third is visible, stops once none is: no flicker at the edge in between.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) inView.current = false
        else if (entry.intersectionRatio >= 0.35) inView.current = true
        else return
        sync()
      },
      { threshold: [0, 0.35] }
    )
    io.observe(video)

    // Motion settings can change while the page is open. Safari before 14 only has the old
    // addListener/removeListener on MediaQueryList; addEventListener there throws.
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const modernMq = typeof reduceMotion.addEventListener === 'function'
    if (modernMq) reduceMotion.addEventListener('change', sync)
    else reduceMotion.addListener(sync)
    const htmlClass = new MutationObserver(sync)
    htmlClass.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    return () => {
      io.disconnect()
      if (modernMq) reduceMotion.removeEventListener('change', sync)
      else reduceMotion.removeListener(sync)
      htmlClass.disconnect()
    }
  }, [sync])

  const toggle = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      intent.current = 'play'
      // The button can be reached while less than a third is visible.
      inView.current = true
    } else {
      intent.current = 'pause'
    }
    sync()
  }

  return (
    <div className={`relative isolate aspect-[9/16] overflow-hidden rounded-card bg-surface ${className}`}>
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        width={720}
        height={1280}
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="absolute inset-0 h-full w-full object-cover photo-grade"
      />
      {/* Bottom corner away from the site's fixed bottom bar: below md the "הגשת מועמדות" pill is
          bottom-left (end in RTL), so start (right); from md the round a11y button is bottom-right,
          so end (left). Otherwise the pill or the a11y button covers it as the video scrolls by. */}
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? 'השהיית הסרטון' : 'הפעלת הסרטון'}
        className="absolute bottom-3 start-3 md:start-auto md:end-3 flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(212,162,78,0.35)] bg-[rgba(18,12,8,0.55)] text-cream backdrop-blur-sm transition-colors duration-200 hover:border-amber hover:bg-[rgba(18,12,8,0.75)] hover:text-gold-bright"
      >
        {/* Media icons are not mirrored in RTL. */}
        {playing ? (
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-[1.125rem] w-[1.125rem]">
            <rect x="6" y="5" width="4" height="14" rx="1" />
            <rect x="14" y="5" width="4" height="14" rx="1" />
          </svg>
        ) : (
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-[1.125rem] w-[1.125rem]">
            <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
          </svg>
        )}
      </button>
    </div>
  )
}
