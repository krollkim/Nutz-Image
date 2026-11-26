'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import Image from 'next/image'
import Button from '@/components/ui/Button'
import { A11yIcon } from '@/components/layout/AccessibilityWidget'
import { A11Y_PANEL_ID, useA11yPanel } from '@/components/layout/A11yPanelContext'

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { open: isA11yOpen, setOpen: setA11yOpen } = useA11yPanel()

  // Only one of the two overlays at a time: the a11y panel opening (from either toggle) closes the
  // menu, and opening the menu closes the panel (in toggleMenu).
  useEffect(() => {
    if (isA11yOpen) setIsMenuOpen(false)
  }, [isA11yOpen])

  const toggleMenu = () => {
    const next = !isMenuOpen
    setIsMenuOpen(next)
    if (next) setA11yOpen(false)
  }

  // The panel sits at the end of the DOM (bottom bar), so focus moves into it when it is opened
  // from here; otherwise the next Tab would go to the hamburger.
  const toggleA11y = () => {
    const next = !isA11yOpen
    setA11yOpen(next)
    if (next) requestAnimationFrame(() => document.getElementById(A11Y_PANEL_ID)?.focus({ preventScroll: true }))
  }

  // Close the mobile menu on Escape.
  useEffect(() => {
    if (!isMenuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isMenuOpen])

  const navLinks = [
    { label: 'בית', href: '/' },
    { label: 'השיטה', href: '/method' },
    { label: 'תוצאות', href: '/results' },
    { label: 'הסיפור שלי', href: '/about' },
    { label: 'שאלות', href: '/faq' },
  ]

  return (
    <header
      className="fixed top-0 w-full border-b border-[var(--border-subtle)] z-50"
      style={{ background: 'rgba(18, 12, 6, 0.92)', backdropFilter: 'blur(12px)' }}
    >
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        {/* Logo (Right/RTL) */}
        <Link href="/" className="flex items-center">
          <Image
            src="/images/logos/nutz-logo.png"
            alt="NUTZ Logo"
            width={52}
            height={52}
            priority
            className="w-auto"
            style={{ height: '52px' }}
          />
        </Link>

        {/* Desktop Nav (Center) */}
        <nav className="hidden md:flex gap-8 flex-1 justify-center font-rubik">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-text-primary hover:text-amber transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* CTA Button (Left/RTL) */}
        <div className="hidden md:block">
          <Button variant="primary" size="md" href="/contact">
            להתחיל תהליך
          </Button>
        </div>

        {/* Mobile: a11y icon + hamburger. RTL, so the icon (right of the hamburger) comes first in
            the DOM and in Tab order, matching what is seen. Hit area 44px at any text size. */}
        <div className="flex items-center gap-1 md:hidden">
          <button
            type="button"
            onClick={toggleA11y}
            aria-label="פתיחת תפריט נגישות"
            aria-expanded={isA11yOpen}
            aria-controls={A11Y_PANEL_ID}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-amber"
          >
            <A11yIcon className="h-[1.625rem] w-[1.625rem]" />
          </button>

          {/* Mobile Hamburger. w-6 (1em of text-2xl) fits both ☰ and ✕, so the swap does not move the icon */}
          <button
            type="button"
            className="w-6 text-text-primary text-2xl leading-none"
            onClick={toggleMenu}
            aria-label={isMenuOpen ? 'סגירת תפריט' : 'פתיחת תפריט'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            <span aria-hidden="true">{isMenuOpen ? '✕' : '☰'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <nav id="mobile-menu" className="md:hidden bg-surface p-4 flex flex-col gap-4 font-rubik">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-text-primary hover:text-amber transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <Button
            variant="primary"
            size="md"
            href="/contact"
            className="w-full text-center"
            onClick={() => setIsMenuOpen(false)}
          >
            להתחיל תהליך
          </Button>
        </nav>
      )}
    </header>
  )
}
