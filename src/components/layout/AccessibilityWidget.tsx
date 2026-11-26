'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { A11Y_PANEL_ID, useA11yPanel } from '@/components/layout/A11yPanelContext'

const STORAGE_KEY = 'nutz-a11y'
const FONT_MIN = 90
const FONT_MAX = 150
const FONT_STEP = 10

interface A11ySettings {
  fontScale: number
  highContrast: boolean
  noMotion: boolean
  highlightLinks: boolean
}

const DEFAULTS: A11ySettings = {
  fontScale: 100,
  highContrast: false,
  noMotion: false,
  highlightLinks: false,
}

function applySettings(s: A11ySettings) {
  const html = document.documentElement
  html.style.fontSize = `${s.fontScale}%`
  html.classList.toggle('a11y-high-contrast', s.highContrast)
  html.classList.toggle('a11y-no-motion', s.noMotion)
  html.classList.toggle('a11y-highlight-links', s.highlightLinks)
}

/** Universal access figure. Also used by the header toggle below md. */
export function A11yIcon({ className }: { className?: string }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <circle cx="12" cy="3.5" r="2" />
      <path d="M21 7.5c-2.6.9-5.3 1.4-9 1.4S5.6 8.4 3 7.5l.6 2c2 .7 4 1.1 6 1.3v2.2c0 1-.2 2-.7 3.2L7 22l1.9.7 1.8-5h.6l1.8 5L15 22l-1.9-5.6c-.5-1.2-.7-2.2-.7-3.2v-2.2c2-.2 4-.6 6-1.3l.6-2z" />
    </svg>
  )
}

export default function AccessibilityWidget() {
  const { open, setOpen } = useA11yPanel()
  const [settings, setSettings] = useState<A11ySettings>(DEFAULTS)

  // Restore saved settings on mount.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = { ...DEFAULTS, ...JSON.parse(raw) } as A11ySettings
        setSettings(parsed)
        applySettings(parsed)
      }
    } catch {
      // ignore corrupt storage
    }
  }, [])

  const update = useCallback((patch: Partial<A11ySettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch }
      applySettings(next)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // ignore
      }
      return next
    })
  }, [])

  // Below md the panel hangs from the header like a dropdown. Its top is the header's real bottom
  // edge (--header-bottom), re-measured whenever the header resizes (e.g. the text size buttons).
  const headerObserver = useRef<ResizeObserver | null>(null)
  const attachPanel = useCallback((panel: HTMLDivElement | null) => {
    headerObserver.current?.disconnect()
    headerObserver.current = null
    const header = document.querySelector('header')
    if (!panel || !header) return
    const place = () => panel.style.setProperty('--header-bottom', `${header.getBoundingClientRect().bottom}px`)
    place()
    headerObserver.current = new ResizeObserver(place)
    headerObserver.current.observe(header)
  }, [])

  // Close and hand focus back to the toggle on screen (header icon below md, round button from md),
  // so keyboard focus does not drop to the page body.
  const close = useCallback(() => {
    setOpen(false)
    const toggles = document.querySelectorAll<HTMLElement>(`[aria-controls="${A11Y_PANEL_ID}"]`)
    Array.from(toggles).find((t) => t.getClientRects().length > 0)?.focus()
  }, [setOpen])

  // Escape closes the panel while focus is inside it or on one of its toggles.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const el = document.activeElement
      const inPanel = !!el && !!document.getElementById(A11Y_PANEL_ID)?.contains(el)
      const onToggle = el?.getAttribute('aria-controls') === A11Y_PANEL_ID
      if (inPanel || onToggle) close()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, close])

  const reset = useCallback(() => {
    applySettings(DEFAULTS)
    setSettings(DEFAULTS)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
  }, [])

  return (
    <>
      {/* Toggle button, md and up (bottom bar in layout.tsx). Below md the toggle is an icon in
          Header.tsx, because any fixed spot at the bottom covers the hero h1 at some phone heights. */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="פתיחת תפריט נגישות"
        aria-expanded={open}
        aria-controls={A11Y_PANEL_ID}
        className="pointer-events-auto max-md:hidden w-12 h-12 rounded-full bg-gradient-cta text-[#2A1606] shadow-cta flex items-center justify-center hover:brightness-110 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-bright)]"
      >
        <A11yIcon />
      </button>

      {/* Panel. From md: above the round button, never taller than the space up to the top of the
          screen (short landscape phones), scrolling inside. Below md: flush under the header's bottom
          border, square top corners, left edge (the end edge in RTL) on the header's px-4, in line
          with the hamburger. It takes focus when opened from the header icon; as a dialog container
          it gets no focus ring of its own (its controls keep theirs). */}
      {open && (
        <div
          ref={attachPanel}
          id={A11Y_PANEL_ID}
          tabIndex={-1}
          role="dialog"
          aria-label="הגדרות נגישות"
          className="pointer-events-auto fixed bottom-20 right-6 max-h-[calc(100svh-5rem-8px)] overflow-y-auto focus-visible:outline-none max-md:bottom-auto max-md:left-4 max-md:right-auto max-md:top-[var(--header-bottom)] max-md:max-h-[calc(100svh-var(--header-bottom)-16px)] max-md:rounded-t-none max-md:border-t-0 z-[60] w-72 max-w-[calc(100vw-3rem)] bg-surface border border-[var(--border-mid)] rounded-card shadow-gold p-5 font-rubik text-right"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gold-bright">נגישות</h2>
            <button
              type="button"
              onClick={close}
              aria-label="סגירת תפריט נגישות"
              className="text-muted hover:text-text-primary transition-colors text-xl leading-none"
            >
              ✕
            </button>
          </div>

          {/* Font size */}
          <div className="mb-4">
            <p className="text-sm text-muted mb-2">גודל טקסט ({settings.fontScale}%)</p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => update({ fontScale: Math.max(FONT_MIN, settings.fontScale - FONT_STEP) })}
                disabled={settings.fontScale <= FONT_MIN}
                aria-label="הקטנת טקסט"
                className="flex-1 py-2 rounded-pill border border-[var(--border-strong)] text-cream hover:bg-[rgba(212,162,78,0.08)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                א−
              </button>
              <button
                type="button"
                onClick={() => update({ fontScale: Math.min(FONT_MAX, settings.fontScale + FONT_STEP) })}
                disabled={settings.fontScale >= FONT_MAX}
                aria-label="הגדלת טקסט"
                className="flex-1 py-2 rounded-pill border border-[var(--border-strong)] text-cream hover:bg-[rgba(212,162,78,0.08)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                א+
              </button>
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-2">
            <ToggleRow
              label="ניגודיות גבוהה"
              active={settings.highContrast}
              onClick={() => update({ highContrast: !settings.highContrast })}
            />
            <ToggleRow
              label="עצירת אנימציות"
              active={settings.noMotion}
              onClick={() => update({ noMotion: !settings.noMotion })}
            />
            <ToggleRow
              label="הדגשת קישורים"
              active={settings.highlightLinks}
              onClick={() => update({ highlightLinks: !settings.highlightLinks })}
            />
          </div>

          <button
            type="button"
            onClick={reset}
            className="w-full mt-4 py-2 text-sm text-muted hover:text-text-primary transition-colors"
          >
            איפוס הגדרות
          </button>
        </div>
      )}
    </>
  )
}

interface ToggleRowProps {
  label: string
  active: boolean
  onClick: () => void
}

function ToggleRow({ label, active, onClick }: ToggleRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      role="switch"
      aria-checked={active}
      className={`w-full flex items-center justify-between px-4 py-2.5 rounded-card border transition-colors ${
        active
          ? 'border-[var(--gold)] bg-[rgba(212,162,78,0.10)] text-text-primary'
          : 'border-[var(--border-subtle)] text-cream hover:bg-[rgba(212,162,78,0.05)]'
      }`}
    >
      <span>{label}</span>
      <span
        aria-hidden="true"
        className={`text-sm font-bold ${active ? 'text-amber' : 'text-muted'}`}
      >
        {active ? 'פעיל' : 'כבוי'}
      </span>
    </button>
  )
}
