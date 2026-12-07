/** The three tracks ("למי זה מתאים?" cards, /results filter chips). */
export type Pillar = 'מאפס לשליטה' | 'מתקיעות לפריצה' | 'חזרה מפציעה'

export const pillars: Pillar[] = ['מאפס לשליטה', 'מתקיעות לפריצה', 'חזרה מפציעה']

/**
 * A video testimonial. A field left out is still to be decided: the card shows its placeholder
 * (missing pillar: a dashed "קטגוריה תיקבע" tag; missing headline: muted text). No `src` = the
 * video isn't in yet: the play button shows but does nothing. No `length` = no duration chip.
 */
export interface VideoTestimonial {
  /** Also the card's element id, for links like /results#nadav. */
  id: string
  name: string
  pillar?: Pillar
  headline?: string
  process?: string
  /** Video length as m:ss. */
  length?: string
  poster?: string
  src?: string
  /** WebVTT file with Hebrew subtitles. */
  captions?: string
  /** Written quote, shown inside the video card (3 lines, then "קראו את העדות המלאה"). */
  quote?: string
  /** false = not filmed yet: the poster area says "טרם צולם". */
  shot: boolean
}

/**
 * Order matters: Oren first (the home section's first, rightmost card and /results' featured
 * card), then Nadav and Temesgen, the other two home cards.
 *
 * Posters under /images/testimonials/temp/ are TEMPORARY: cropped from screenshots of Liav's
 * Instagram stories. Replace them with a frame from each clean video file (9:16, about 720x1280).
 */
export const videoTestimonials: VideoTestimonial[] = [
  { id: 'oren', name: 'אורן', shot: false },
  {
    id: 'nadav',
    name: 'נדב',
    pillar: 'מתקיעות לפריצה',
    headline: 'ממקום אחרון למקום ראשון',
    process: 'תהליך של שנה',
    length: '0:41',
    poster: '/images/testimonials/temp/nadav.jpg',
    src: '/videos/liav-bars-flow.mp4', // TEMP: Liav's reel, to test the player until Nadav's video arrives
    shot: true,
  },
  {
    id: 'temesgen',
    name: 'טמסגן',
    pillar: 'מאפס לשליטה',
    // U+2060 (word joiner) after the hyphen: "4-5" never splits across lines. Not U+2011 (the
    // non-breaking hyphen): Rubik has no glyph for it, so it showed in a fallback font.
    headline: 'מאפס מתח ומקבילים לסטים של 4-\u20605, תוך 90 יום',
    process: '3 חודשים + המשך לחצי שנה',
    quote:
      'בתקופה הזאת שאני מתאמן אצלך למדתי הרבה על עצמי ושאני מסוגל לתת מעצמי הרבה יותר ממה שחשבתי. אתה תמיד פה כשצריך ודוחף קדימה... אני מרגיש שאני מקבל את כל מה שאני צריך כדי להתקדם ב\'משחק\' הזה ולעלות ברמה.',
    shot: false,
  },
  {
    id: 'eden',
    name: 'עדן',
    pillar: 'מאפס לשליטה',
    headline: 'מאגוז שבור לאתלט קליסטניקס',
    process: 'תהליך של שנה+',
    quote:
      'הגעתי אגוז שבור - שחיף, חלש, לא ידעתי לנהל עומסים. אחרי תהליך של שנה+ הפציעה נעלמה בלי ששמתי לב מרוב שנהנתי מהדרך. ליאב ברודש הוא היחיד שילמד אותך להיכנס לעולם הקליסטניקס עם הכלים המדויקים. פגשת יותר ממאמן - מורה לחיים.',
    shot: false,
  },
  {
    id: 'zohar',
    name: 'זוהר',
    pillar: 'חזרה מפציעה',
    length: '0:30',
    poster: '/images/testimonials/temp/zohar.jpg',
    shot: true,
  },
  {
    id: 'ilai',
    name: 'אילאי',
    pillar: 'מאפס לשליטה',
    headline: 'התמיד והיה עקבי לאורך כל התהליך',
    length: '0:53',
    poster: '/images/testimonials/temp/ilai.jpg',
    shot: true,
  },
  {
    id: 'gal',
    name: 'גל',
    pillar: 'מתקיעות לפריצה',
    headline: 'התאמן ולמד עם ליאב יותר משנתיים',
    process: 'שנתיים+',
    length: '0:57',
    poster: '/images/testimonials/temp/gal.jpg',
    src: '/videos/liav-bars-flow.mp4', // TEMP: Liav's reel, to test the player until Gal's video arrives
    shot: true,
  },
  {
    id: 'michael',
    name: 'מיכאל',
    length: '0:55',
    poster: '/images/testimonials/temp/michael.jpg',
    shot: true,
  },
]

/** The home section's three videos, in order (Oren first = rightmost). */
export const homeVideoIds = ['oren', 'nadav', 'temesgen']

/** /results featured card: placeholder copy from the design until Oren's video is shot. */
export const orenFeaturedCopy = {
  headline: 'כותרת העדות של אורן',
  quote: 'ציטוט קצר מתוך העדות של אורן יופיע כאן, שניים או שלושה משפטים במילים שלו.',
  process: 'משך התהליך יתעדכן',
}

/**
 * A written testimonial (/results "במילים שלהם"). Temesgen's and Eden's are in their video cards.
 * No `name` = the card shows a muted "שם יתעדכן" until it is known.
 */
export interface WrittenTestimonial {
  name?: string
  attribution: string
  quote: string
  pillar?: Pillar
}

export const writtenTestimonials: WrittenTestimonial[] = [
  {
    name: 'יונתן',
    attribution: 'תהליך 9 חודשים',
    pillar: 'מתקיעות לפריצה',
    quote:
      'הגעתי כדי להשתפר בפרונט, פלאנץ ועמידת יד - והשגתי את שלושתם. אבל מה שבאמת שינה לי זה ההבנה: ליאב מסביר בבהירות ובפשטות שלא פגשתי אצל אף מאמן בארץ. הגוף שלי מרגיש בריא וחזק כמו מעולם - ואני רק בהתחלה.',
  },
  {
    attribution: 'קרוב ל-5 שנים בקליסטניקס · תהליך 3 חודשים',
    pillar: 'מתקיעות לפריצה',
    quote:
      'אני מתאמן קליסטניקס כבר קרוב ל-5 שנים, במהלך התקופה הזאת הפסקתי וחזרתי הרבה פעמים... איתך ב-3 חודשים אני יכול להגיד בביטחון מלא שרכשתי יותר כלים ממה שרכשתי לאורך כל הדרך שלי בקליסטניקס. ההבנה האנטומית ששיתפת איתי, האקטיבציות והחימומים הספציפיים שלימדת אותי, הכל ברמה הכי גבוהה שיש.',
  },
  {
    attribution: 'אתלט תחרותי, אחרי פציעה',
    pillar: 'חזרה מפציעה',
    quote: 'הכוסות רוח שלך עזרו לי כבר פעמיים להחלים מפציעה.',
  },
  {
    attribution: 'שנה וחצי בתהליך',
    quote:
      'אצל ליאב אני מתאמן בסביבות השנה וחצי וזה פשוט תהליך מהפנט, קסום, ובעיקר מרגש! ... המון בפן הפיזי (אלמנטים, פריסטייל, בסיס) ובעיקר בפן המנטלי, שהוא חשוב לא פחות אם לא יותר! ... ממליץ בחום.',
  },
  {
    attribution: 'חודש אימונים עם ליאב בתאילנד',
    quote:
      'הופתעתי ושמחתי לגלות זוויות חדשות לגמרי על גמישות, כוח, שגרת אימונים ומנוחה, ובעיקר לקבל ישר לוריד מידע על כל שריר ומפרק בגוף... אתה לגמרי פרופסור בתחומך, והייתה לי הזכות ללמוד ממך המון בחודש הזה.',
  },
]
