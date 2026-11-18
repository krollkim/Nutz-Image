/**
 * Pricing tiers, top to bottom on /method#pricing:
 * key (Power-Up) -> product (NUTZ 90 DAYS) -> continue (180 / 360 days).
 */
export type PlanTier = 'key' | 'product' | 'continue'

export interface PlanTierInfo {
  id: PlanTier
  label: string
  description?: string
}

export interface Plan {
  id: string
  tier: PlanTier
  label: string
  title: string
  subtitle: string
  price: number
  currency: string
  features: string[]
  /** Process steps, in order (main product only). */
  steps?: string[]
  /** One-line recommendation shown on the card (main product only). */
  recommendation?: string
}

export const tiers: PlanTierInfo[] = [
  {
    id: 'key',
    label: 'המפתח · POWERUP',
    description:
      'לא אימון ניסיון - טעימה מהגישה והניתוח האישי של ליאב: מייעצים, מכווינים ומיישמים באותו רגע.',
  },
  {
    id: 'product',
    label: 'המוצר · 90 יום',
  },
  {
    id: 'continue',
    label: 'להמשיך לטפס',
    description: 'המשך למי שסיים את ה-90 יום.',
  },
]

export const plans: Plan[] = [
  {
    id: 'powerup-60',
    tier: 'key',
    label: 'POWERUP 60 MIN',
    title: 'פגישת POWERUP שעה',
    subtitle: 'הצעד הראשון שלך',
    price: 350,
    currency: 'ש"ח',
    features: ['מפגש אונליין אישי בווידאו (1:1)'],
  },
  {
    id: 'powerup-120',
    tier: 'key',
    label: 'POWERUP 120 MIN',
    title: 'פגישת POWERUP מורחבת שעתיים',
    subtitle: 'לצלילה עמוקה',
    price: 580,
    currency: 'ש"ח',
    features: ['מפגש אונליין אישי בווידאו (1:1)', 'זמן מורחב'],
  },
  {
    id: '90-days',
    tier: 'product',
    label: '90 DAYS',
    title: 'NUTZ 90 DAYS',
    subtitle: 'יסודות הקליסטניקס',
    price: 3050,
    currency: 'ש"ח',
    features: ['תוכנית אימונים מתעדכנת', 'ליווי 1:1 אונליין', 'קהילה סגורה'],
    steps: [
      'אבחון והגדרת מטרות',
      'תוכנית אישית',
      'כוח, טכניקה ויכולות',
      'מעקב, התאמות ומשוב',
      'הבנה ועצמאות',
    ],
    recommendation: 'ליאב ממליץ על תהליך של 3 חודשים לפחות.',
  },
  {
    id: '180-days',
    tier: 'continue',
    label: '180 DAYS',
    title: 'העמקה והטמעה',
    subtitle: 'שלב ההעמקה וההטמעה',
    price: 5800,
    currency: 'ש"ח',
    features: ['תוכנית אימונים מתעדכנת', 'ליווי 1:1 אונליין', 'קהילה סגורה', 'תכני העשרה'],
  },
  {
    id: '360-days',
    tier: 'continue',
    label: '360 DAYS',
    title: 'תהליך שנתי מלא',
    subtitle: 'שנה מלאה של פיתוח',
    price: 10500,
    currency: 'ש"ח',
    features: ['תוכנית אימונים מתעדכנת', 'ליווי 1:1 אונליין', 'קהילה סגורה', 'תכני העשרה', 'ייעוץ תזונה'],
  },
]

/** "3,050" - fixed locale so server and client render the same string. */
export function formatPrice(price: number): string {
  return price.toLocaleString('en-US')
}
