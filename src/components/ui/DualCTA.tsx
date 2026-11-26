import Button from '@/components/ui/Button'

interface DualCTAProps {
  /** Secondary "learn more" link text (e.g. "עוד על השיטה") */
  secondaryText: string
  /** Secondary link target (e.g. "/method") */
  secondaryHref: string
  /** "הגשת מועמדות" target. Defaults to the /contact page; "#apply" jumps to the form embedded on the home page. */
  primaryHref?: string
  /** 'link' turns the secondary into a plain text link, so the filled button is the only pill. */
  secondaryVariant?: 'secondary' | 'link'
  /** Append a "←" after secondaryText, hidden from screen readers (it would be read as "left arrow"). */
  arrow?: boolean
}

/**
 * Paired call-to-action: a dominant "הגשת מועמדות" (primary/filled) button
 * alongside a secondary "learn more" (outline) button, or a text link with secondaryVariant="link".
 * RTL: primary sits first (right).
 */
export default function DualCTA({
  secondaryText,
  secondaryHref,
  primaryHref = '/contact',
  secondaryVariant = 'secondary',
  arrow = false,
}: DualCTAProps) {
  const asLink = secondaryVariant === 'link'
  return (
    <div
      className={
        asLink
          ? 'flex flex-col sm:flex-row gap-x-8 gap-y-5 justify-center items-center'
          : 'flex flex-col sm:flex-row gap-4 justify-center items-center'
      }
    >
      <Button variant="primary" size="lg" href={primaryHref}>
        הגשת מועמדות
      </Button>
      <Button variant={secondaryVariant} size="lg" href={secondaryHref}>
        {secondaryText}
        {arrow && (
          <>
            {' '}
            <span aria-hidden="true">←</span>
          </>
        )}
      </Button>
    </div>
  )
}
