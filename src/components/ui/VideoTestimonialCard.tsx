'use client'

import { useCallback, useEffect, useId, useRef, useState, type FocusEvent, type SyntheticEvent } from 'react'
import { flushSync } from 'react-dom'
import Image from 'next/image'
import PillarTag from '@/components/ui/PillarTag'
import type { VideoTestimonial } from '@/data/testimonials'

/*
 * Video testimonial card with an inline player: a 9:16 frame, the meta below it (never on the face).
 * Ported from the design's VideoCard (design_handoff_video_testimonials/VideoCard.dc.html).
 *
 * States: idle (poster + play button + duration chip, no <video> yet, nothing loads), playing
 * (<video> mounted, sound on, bottom controls, progress filling from the start = right), paused
 * (dimmed, resume button, controls stay), ended (video unmounted, poster dimmed, replay).
 *
 * One full-frame <button> toggles play/pause in every state, so focus stays put; its aria-label
 * follows the state. Only one video plays at a time: play fires PLAY_EVENT with this card's uid and
 * every other playing card pauses. RESET_EVENT with a uid prefix sends those cards back to idle
 * (the /results filter chips use it).
 *
 * No `src` yet: the poster (or the "טרם צולם" placeholder) and the play button show, but the button
 * is aria-disabled and does nothing. The card root is a size container, so the play button,
 * controls and the name/headline scale with the card width (cqw). Text clamps have rem bounds, so
 * they follow the a11y text size at their ends.
 */

/** Fired on play with the card's uid: every other playing card pauses. */
const PLAY_EVENT = 'nutz-play'
/** Fired with a uid prefix (e.g. 'grid-'): those cards stop and go back to idle. */
export const RESET_EVENT = 'nutz-reset'

type Status = 'idle' | 'playing' | 'paused' | 'ended'

/** OS reduced motion, or the a11y widget's "stop animations" (same check as LoopVideo). */
function motionOff() {
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.classList.contains('a11y-no-motion')
  )
}

/** Live motionOff(): both settings can change while the page is open (the widget sets its class after mount). */
function useMotionOff() {
  const [off, setOff] = useState(false)
  useEffect(() => {
    const update = () => setOff(motionOff())
    update()
    // Safari before 14 only has addListener/removeListener on MediaQueryList.
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const modernMq = typeof mq.addEventListener === 'function'
    if (modernMq) mq.addEventListener('change', update)
    else mq.addListener(update)
    const htmlClass = new MutationObserver(update)
    htmlClass.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => {
      if (modernMq) mq.removeEventListener('change', update)
      else mq.removeListener(update)
      htmlClass.disconnect()
    }
  }, [])
  return off
}

/** "0:41" -> 41. Fallback 30 until the video's own duration is known. */
function parseLen(length?: string) {
  const m = /^(\d+):(\d{2})$/.exec(length || '')
  return m ? +m[1] * 60 + +m[2] : 30
}

function fmt(seconds: number) {
  const s = Math.max(0, Math.ceil(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/* Lucide-style icons. Media icons are not mirrored in RTL, so their optical nudges stay physical. */
function PlayIcon({ className, nudge }: { className: string; nudge: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={className} style={{ marginLeft: nudge }}>
      <path d="M7 5.2v13.6a1.2 1.2 0 0 0 1.8 1l11-6.8a1.2 1.2 0 0 0 0-2L8.8 4.2A1.2 1.2 0 0 0 7 5.2z" />
    </svg>
  )
}

const SPEAKER_PATH =
  'M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z'

/** The small round controls: clamp(32px, 15cqw, 44px). */
const CONTROL =
  'flex h-[clamp(32px,15cqw,44px)] w-[clamp(32px,15cqw,44px)] flex-none cursor-pointer items-center justify-center rounded-pill border border-[rgba(240,228,204,0.16)] p-0 focus-visible:outline-gold-bright'

interface VideoTestimonialCardProps {
  person: VideoTestimonial
  /** Unique per card on the page; PLAY_EVENT and RESET_EVENT match on it. */
  uid: string
  /** next/image `sizes` for the poster (the card's rendered width). */
  sizes: string
  /** Show person.quote under the meta (3 lines, then a toggle when it is long). */
  showQuote?: boolean
  /** Classes for the meta block, e.g. 'lg:hidden' where a side panel replaces it. */
  metaClassName?: string
}

export default function VideoTestimonialCard({
  person,
  uid,
  sizes,
  showQuote = false,
  metaClassName = '',
}: VideoTestimonialCardProps) {
  const [status, setStatus] = useState<Status>('idle')
  const [t, setT] = useState(0)
  const [dur, setDur] = useState(0)
  const [muted, setMuted] = useState(false)
  const [cc, setCc] = useState(false)
  const [hover, setHover] = useState(false)
  const [ring, setRing] = useState(false)
  const [quoteOpen, setQuoteOpen] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  // Read by the window listeners and handlers without re-subscribing.
  const statusRef = useRef<Status>(status)
  statusRef.current = status
  const motionIsOff = useMotionOff()
  const quoteId = useId()

  const playable = !!person.src
  const name = person.name

  const pause = useCallback(() => {
    videoRef.current?.pause()
    setStatus('paused')
  }, [])

  const play = () => {
    if (!person.src) return
    const restart = statusRef.current === 'idle' || statusRef.current === 'ended'
    window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: uid }))
    // Mount the <video> now, so play() runs inside the tap (iOS needs that for sound).
    flushSync(() => {
      setStatus('playing')
      if (restart) setT(0)
    })
    const v = videoRef.current
    if (!v) return
    if (restart) {
      try {
        v.currentTime = 0
      } catch {
        // not seekable yet: a fresh element starts at 0 anyway
      }
    }
    v.muted = muted
    if (v.textTracks[0]) v.textTracks[0].mode = cc ? 'showing' : 'hidden'
    v.play().catch((err: unknown) => {
      // AbortError: a pause() came first (double click), nothing to fix. Otherwise the play was
      // refused: show the paused state, or idle if the file itself failed (onError does the same).
      if (err instanceof DOMException && err.name === 'AbortError') return
      if (videoRef.current !== v || statusRef.current !== 'playing') return
      setStatus(v.error ? 'idle' : 'paused')
    })
  }

  const toggle = () => {
    if (!playable) return
    if (statusRef.current === 'playing') pause()
    else play()
  }

  useEffect(() => {
    const onOther = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== uid && statusRef.current === 'playing') pause()
    }
    const onReset = (e: Event) => {
      if (!uid.startsWith((e as CustomEvent<string>).detail)) return
      videoRef.current?.pause()
      setStatus('idle')
      setT(0)
      setQuoteOpen(false)
    }
    window.addEventListener(PLAY_EVENT, onOther)
    window.addEventListener(RESET_EVENT, onReset)
    return () => {
      window.removeEventListener(PLAY_EVENT, onOther)
      window.removeEventListener(RESET_EVENT, onReset)
    }
  }, [uid, pause])

  const onTime = (e: SyntheticEvent<HTMLVideoElement>) => {
    const v = e.currentTarget
    setT(v.currentTime || 0)
    if (Number.isFinite(v.duration) && v.duration > 0) setDur(v.duration)
  }
  const onEnded = () => {
    setStatus('ended')
    setT(0)
  }
  // Paused from outside the card (system media controls, headphones unplugged): show it. The
  // paused check skips a late pause event from a quick pause + play (double click).
  const onVideoPause = () => {
    const v = videoRef.current
    if (statusRef.current === 'playing' && v && v.paused && !v.ended) setStatus('paused')
  }
  // The file failed to load (404, unsupported): back to the poster. No error state in the design.
  const onVideoError = () => {
    statusRef.current = 'idle' // before play()'s rejection handler reads it
    setStatus('idle')
    setT(0)
  }
  const onToggleFocus = (e: FocusEvent<HTMLButtonElement>) => {
    let keyboard = false
    try {
      keyboard = e.currentTarget.matches(':focus-visible')
    } catch {
      // Safari before 15.4 has no :focus-visible: no ring
    }
    setRing(keyboard)
    // Mobile swipe row: bring a card reached with Tab fully into view.
    if (keyboard) e.currentTarget.closest('[role=listitem]')?.scrollIntoView({ inline: 'nearest', block: 'nearest' })
  }
  const toggleMute = () => {
    const m = !muted
    if (videoRef.current) videoRef.current.muted = m
    setMuted(m)
  }
  const toggleCC = () => {
    const c = !cc
    const track = videoRef.current?.textTracks[0]
    if (track) track.mode = c ? 'showing' : 'hidden'
    setCc(c)
  }

  const playing = status === 'playing'
  const paused = status === 'paused'
  const ended = status === 'ended'
  const duration = dur || parseLen(person.length)
  // Hover and keyboard focus look the same (the ring is keyboard only). Not on a card that can't play.
  const active = playable && (hover || ring)
  const lift = active && !motionIsOff
  const quote = showQuote ? person.quote : undefined
  const quoteLong = (quote || '').length > 110
  const quoteClamped = quoteLong && !quoteOpen

  const toggleLabel = !playable
    ? `העדות של ${name} תעלה בקרוב`
    : playing
      ? `השהה את העדות של ${name}`
      : ended
        ? `נגן שוב את העדות של ${name}`
        : paused
          ? `המשך לנגן את העדות של ${name}`
          : `נגן את העדות של ${name}`

  return (
    <div
      id={person.id}
      // Anchor target (/results#nadav): clear of the fixed header (py-4 + 52px logo) with some air.
      className="w-full scroll-mt-[calc(2rem+52px+1.5rem)] font-rubik text-text-primary [container-type:inline-size]"
    >
      <div
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
        onPointerLeave={() => setHover(false)}
        className="relative isolate aspect-[9/16] w-full overflow-hidden rounded-card border border-border-color bg-gradient-card"
      >
        {person.poster ? (
          <Image
            src={person.poster}
            alt=""
            fill
            sizes={sizes}
            className={`object-cover transition-transform duration-500 ease-[ease] ${lift ? 'scale-[1.03]' : 'scale-100'}`}
          />
        ) : (
          <>
            <div
              className={`absolute inset-0 transition-transform duration-500 ease-[ease] [background:radial-gradient(ellipse_60%_34%_at_50%_33%,rgba(240,217,168,0.12),transparent_70%),linear-gradient(175deg,#3A2410_0%,#24170B_55%,#1A1208_100%)] ${lift ? 'scale-[1.03]' : 'scale-100'}`}
            />
            {!person.shot && (
              <div className="pointer-events-none absolute inset-2.5 rounded-[10px] border border-dashed border-[rgba(212,162,78,0.28)]" />
            )}
            <div className="pointer-events-none absolute start-4 top-3.5 z-[3] text-xs font-medium leading-[normal] text-muted">
              {person.shot ? 'פוסטר זמני' : 'טרם צולם'}
            </div>
          </>
        )}

        {playable && (playing || paused) && (
          <video
            ref={videoRef}
            src={person.src}
            poster={person.poster}
            playsInline
            preload="none"
            onTimeUpdate={onTime}
            onLoadedMetadata={onTime}
            onEnded={onEnded}
            onPause={onVideoPause}
            onError={onVideoError}
            className="absolute inset-0 h-full w-full bg-bg object-cover"
          >
            {person.captions && <track kind="subtitles" srcLang="he" label="עברית" src={person.captions} />}
          </video>
        )}

        {(paused || ended) && (
          <div className="pointer-events-none absolute inset-0 z-[1] bg-[rgba(18,12,6,0.5)]" />
        )}

        {person.length && (status === 'idle' || ended) && (
          // aria-hidden: read alone it is a bare "0:41" before the button.
          <div
            aria-hidden="true"
            className="pointer-events-none absolute end-3 top-3 z-[3] flex items-center gap-1.5 rounded-pill bg-[rgba(18,12,6,0.72)] px-2.5 pb-px pt-[3px] text-text-primary"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="-mt-0.5"
            >
              <path d={SPEAKER_PATH} />
              <path d="M16 9a5 5 0 0 1 0 6" />
            </svg>
            <span className="font-bebas text-[1.1875rem] leading-none tracking-[0.5px] [direction:ltr]">
              {person.length}
            </span>
          </div>
        )}

        <button
          type="button"
          aria-label={toggleLabel}
          aria-disabled={playable ? undefined : true}
          onClick={toggle}
          // Keyboard focus only, like :focus-visible (the ring below replaces the outline).
          onFocus={onToggleFocus}
          onBlur={() => setRing(false)}
          className={`absolute inset-0 z-[2] m-0 flex flex-col items-center justify-center gap-3 border-0 bg-transparent p-0 font-rubik [-webkit-tap-highlight-color:transparent] focus-visible:outline-none ${playable ? 'cursor-pointer' : 'cursor-default'}`}
        >
          {!playing && (
            <span
              aria-hidden="true"
              className={`flex aspect-square w-[clamp(48px,24cqw,88px)] items-center justify-center rounded-pill bg-gradient-cta text-chocolate transition-[transform,box-shadow] duration-200 ease-[ease] ${
                lift ? 'scale-[1.08]' : 'scale-100'
              } ${active ? 'shadow-[0_10px_32px_rgba(224,123,45,0.5)]' : 'shadow-[0_6px_20px_rgba(224,123,45,0.3)]'}`}
            >
              {ended ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-[40%] w-[40%]"
                >
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
              ) : (
                <PlayIcon className="h-[42%] w-[42%]" nudge="9%" />
              )}
            </span>
          )}
          {ended && (
            // Shadow: keeps it readable on a bright poster under the dim layer.
            <span className="text-[0.9375rem] font-semibold leading-[normal] text-text-primary [text-shadow:0_1px_8px_rgba(18,12,6,0.8)]">
              צפייה חוזרת
            </span>
          )}
        </button>

        {cc && !person.captions && (playing || paused) && (
          <div className="pointer-events-none absolute inset-x-3 bottom-[clamp(56px,22cqw,80px)] z-[4] flex justify-center">
            <span className="rounded-lg bg-[rgba(18,12,6,0.82)] px-3 py-1.5 text-center text-sm font-medium leading-[1.4] text-text-primary">
              כתוביות בעברית יופיעו כאן
            </span>
          </div>
        )}

        {(playing || paused) && (
          <>
            <div className="absolute inset-x-0 bottom-0 z-[4] flex items-center gap-1.5 bg-[linear-gradient(to_top,rgba(18,12,6,0.88),rgba(18,12,6,0))] px-2.5 pb-3.5 pt-8">
              <button
                type="button"
                aria-label={playing ? 'השהה' : 'נגן'}
                onClick={toggle}
                className={`${CONTROL} bg-[rgba(18,12,6,0.6)] text-text-primary hover:bg-[rgba(58,36,16,0.95)]`}
              >
                {playing ? (
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-[48%] w-[48%]">
                    <rect x="6" y="4.5" width="4" height="15" rx="1.4" />
                    <rect x="14" y="4.5" width="4" height="15" rx="1.4" />
                  </svg>
                ) : (
                  <PlayIcon className="h-[48%] w-[48%]" nudge="8%" />
                )}
              </button>
              <button
                type="button"
                aria-label={muted ? 'בטל השתקה' : 'השתק'}
                aria-pressed={muted}
                onClick={toggleMute}
                className={`${CONTROL} bg-[rgba(18,12,6,0.6)] text-text-primary hover:bg-[rgba(58,36,16,0.95)]`}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-1/2 w-1/2"
                >
                  <path d={SPEAKER_PATH} />
                  {muted ? (
                    <>
                      <path d="M22 9l-6 6" />
                      <path d="M16 9l6 6" />
                    </>
                  ) : (
                    <>
                      <path d="M16 9a5 5 0 0 1 0 6" />
                      <path d="M19.4 18.4a9 9 0 0 0 0-12.8" />
                    </>
                  )}
                </svg>
              </button>
              <button
                type="button"
                aria-label="כתוביות בעברית"
                aria-pressed={cc}
                onClick={toggleCC}
                className={`${CONTROL} ${cc ? 'bg-[rgba(240,217,168,0.92)] text-chocolate' : 'bg-[rgba(18,12,6,0.6)] text-text-primary'}`}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-1/2 w-1/2"
                >
                  <rect x="3" y="5" width="18" height="14" rx="3" />
                  <path d="M7 15h4M15 15h2M7 11h2M13 11h4" />
                </svg>
              </button>
              {/* Time remaining, pushed to the far end (left). The ltr is on the inner span, so it
                  doesn't flip which side ms-auto pushes from. */}
              <span className="ms-auto pt-0.5 font-bebas text-[1.1875rem] leading-none tracking-[0.5px] text-text-primary">
                <span dir="ltr">{fmt(duration - t)}</span>
              </span>
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[3px] bg-[rgba(240,228,204,0.18)]">
              <div
                className="absolute inset-y-0 start-0 bg-amber"
                style={{ width: `${Math.min(100, (t / duration) * 100).toFixed(2)}%` }}
              />
            </div>
          </>
        )}

        {ring && (
          <div className="pointer-events-none absolute inset-0 z-[6] rounded-card border-[3px] border-gold-bright" />
        )}
      </div>

      <div className={`flex flex-col items-start gap-2 pt-[1.125rem] ${metaClassName}`}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h3 className="m-0 text-[length:clamp(1.125rem,7.5cqw,2rem)] font-black leading-[1.1] text-text-primary">
            {name}
          </h3>
          <PillarTag pillar={person.pillar} />
        </div>
        {person.headline ? (
          <p className="m-0 text-pretty text-[length:clamp(0.9375rem,5.2cqw,1.3125rem)] font-medium leading-[1.45] text-cream">
            {person.headline}
          </p>
        ) : (
          <p className="m-0 text-[length:clamp(0.9375rem,5.2cqw,1.3125rem)] font-medium leading-[1.45] text-muted">
            כותרת העדות תיקבע
          </p>
        )}
        {person.process && <p className="m-0 text-sm leading-normal text-muted">{person.process}</p>}
        {quote && (
          <div className="mt-1.5 flex w-full flex-col items-start gap-2 border-t border-border-color pt-3.5">
            <p
              id={quoteId}
              className={`m-0 text-pretty text-[0.9375rem] leading-[1.65] text-cream ${quoteClamped ? 'line-clamp-3' : ''}`}
            >
              ״{quote}״
            </p>
            {quoteLong && (
              <button
                type="button"
                aria-expanded={quoteOpen}
                aria-controls={quoteId}
                onClick={() => setQuoteOpen((o) => !o)}
                className="cursor-pointer rounded border-0 bg-transparent py-1 font-rubik text-sm font-semibold leading-[normal] text-amber hover:text-gold-bright focus-visible:outline-gold-bright"
              >
                {quoteOpen ? 'הצג פחות' : 'קראו את העדות המלאה'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
