interface PillarTagProps {
  /** The track name. Missing = still to be decided: a dashed, muted "קטגוריה תיקבע". */
  pillar?: string
  /** 'sm' (13px, 3/10 padding): cards. 'md' (14px, 4/12): /results' featured card. */
  size?: 'sm' | 'md'
}

/** Track tag (pill) for the testimonial cards. */
export default function PillarTag({ pillar, size = 'sm' }: PillarTagProps) {
  // sm: below md the text may wrap (2-column /results grid at 130-150% text, where one line ran
  // past the card). The radius is then half a one-line tag's height (0.375rem padding + 1.1375rem
  // line + 2px border), so one line still reads as a pill and two lines as a rounded box.
  // md (featured card, lg only): one line. The design sets no line-height there (the browser's
  // normal, not the site's 1.5).
  const sizing =
    size === 'md'
      ? 'whitespace-nowrap rounded-pill px-3 py-1 text-sm leading-[normal]'
      : 'rounded-[calc(0.75625rem+1px)] px-2.5 py-[0.1875rem] text-[0.8125rem] leading-[1.4] md:whitespace-nowrap md:rounded-pill'

  if (!pillar) {
    return (
      <span
        className={`inline-flex max-w-full items-center border border-dashed border-[rgba(154,136,104,0.55)] font-rubik font-medium text-muted ${sizing}`}
      >
        קטגוריה תיקבע
      </span>
    )
  }

  return (
    <span
      className={`inline-flex max-w-full items-center border border-[rgba(212,162,78,0.3)] bg-[rgba(212,162,78,0.1)] font-rubik font-semibold text-amber ${sizing}`}
    >
      {pillar}
    </span>
  )
}
