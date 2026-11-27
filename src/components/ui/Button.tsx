import Link from 'next/link'
import { ReactNode } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'link'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps {
  variant?: ButtonVariant
  size?: ButtonSize
  href?: string
  onClick?: () => void
  children: ReactNode
  className?: string
  disabled?: boolean
  /** Native button type. Defaults to 'button' to avoid accidental form submits. */
  type?: 'button' | 'submit' | 'reset'
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-gradient-cta text-[#2A1606] font-semibold rounded-pill shadow-cta hover:brightness-110 hover:-translate-y-0.5',
  secondary: 'border border-[var(--border-strong)] text-cream rounded-pill hover:bg-[rgba(212,162,78,0.08)]',
  ghost: 'text-muted hover:text-text-primary',
  /** Inline text link: no pill, no background. Its "←" goes in a separate <span aria-hidden="true">
   *  (inline in the label, or DualCTA's `arrow` prop), so screen readers don't read it out. */
  link: 'inline-block text-amber font-semibold underline-offset-4 hover:underline hover:text-gold-bright',
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-5 py-2 text-sm',
  md: 'px-8 py-2.5 text-base',
  lg: 'px-10 py-3.5 text-lg',
}

/** `link` keeps only the text size: the pill padding above would make it look like a button again. */
const linkSizeStyles: Record<ButtonSize, string> = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  href,
  onClick,
  children,
  className = '',
  disabled = false,
  type = 'button',
}: ButtonProps) {
  const isLink = variant === 'link'
  const baseStyles = isLink
    ? 'font-rubik transition-colors duration-200'
    : 'font-rubik transition-all duration-200 font-medium hover:scale-[1.02]'
  const combinedStyles = `${baseStyles} ${variantStyles[variant]} ${isLink ? linkSizeStyles[size] : sizeStyles[size]} ${className}`

  if (href) {
    return (
      <Link href={href} className={combinedStyles}>
        {children}
      </Link>
    )
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${combinedStyles} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {children}
    </button>
  )
}
