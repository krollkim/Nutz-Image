/**
 * NUTZ Ranking System: Liav's own level ladder, "הדרך שלך לשליטה בקליסטניקס".
 * Five stages that grow like a tree: root -> stem -> trunk -> crown -> Pro, 22 levels in all.
 *
 * Names and numbers are his, copied as he wrote them. His original text separates the parts
 * with long dashes; the site never renders those, so here the parts are separate fields.
 *
 * `range` is the display string for the stage (the home teaser shows it). `example` is the one
 * level name shown for the stage; it must be one of that stage's `levels`.
 */

export type RankStageId = 'root' | 'stem' | 'trunk' | 'crown' | 'pro'

export interface RankLevel {
  /** Level name, Latin script, camelCase as Liav wrote it (shown in Rubik). */
  name: string
  /** Level number as Liav wrote it. */
  level: number
}

export interface RankStage {
  id: RankStageId
  /** Stage number, 1-5. */
  number: number
  /** Stage name as shown on the site (Hebrew, or "Pro"). */
  name: string
  /** Language of `name` when it is not Hebrew. */
  nameLang?: 'en'
  /** Extra stage title from Liav's text (stage 1 only). */
  tagline?: string
  /** Display range of the stage's levels. */
  range: string
  /** The one level name shown for this stage. */
  example: string
  levels: RankLevel[]
}

export const rankingSystem = {
  title: 'NUTZ Ranking System',
  subtitle: 'הדרך שלך לשליטה בקליסטניקס',
}

export const rankStages: RankStage[] = [
  {
    id: 'root',
    number: 1,
    name: 'שורש',
    tagline: "I'm Nutz to Start Calisthenics",
    range: '0.1-0.4',
    example: 'BrokenNut',
    levels: [
      { name: 'BrokenNut', level: 0.1 },
      { name: 'CrackedNut', level: 0.2 },
      { name: 'Donut', level: 0.3 },
      { name: 'Thinut', level: 0.4 },
    ],
  },
  {
    id: 'stem',
    number: 2,
    name: 'גבעול',
    range: '1-5',
    example: 'Peanut',
    levels: [
      { name: 'NuttingHappenedYet', level: 1 },
      { name: 'NutThereYet', level: 2 },
      { name: 'BabyNut', level: 3 },
      { name: 'Peanut', level: 4 },
      { name: 'Acornut', level: 5 },
    ],
  },
  {
    id: 'trunk',
    number: 3,
    name: 'גזע',
    range: '10-50',
    example: 'Nutural',
    levels: [
      { name: 'GettingNutty', level: 10 },
      { name: 'Nutural', level: 20 },
      { name: 'NuttingGonnaStopMe', level: 30 },
      { name: 'CashewNut', level: 40 },
      { name: 'MacadamiaNut', level: 50 },
    ],
  },
  {
    id: 'crown',
    number: 4,
    name: 'צמרת',
    range: '100-500',
    example: 'Coconut',
    levels: [
      { name: 'Chestnut', level: 100 },
      { name: 'Coconut', level: 200 },
      { name: 'Walnut', level: 300 },
      { name: 'Hazelnut', level: 400 },
      { name: 'Nutella', level: 500 },
    ],
  },
  {
    id: 'pro',
    number: 5,
    name: 'Pro',
    nameLang: 'en',
    // Not "1000-3000": HickoryNut's number below is unconfirmed, so the site shows an open range.
    range: '1000+',
    example: 'Pronut',
    levels: [
      { name: 'Pronut', level: 1000 },
      { name: 'Supinut', level: 2000 },
      // UNCONFIRMED: Liav wrote "רמה 3". The ladder runs 1000, 2000, so it is almost certainly
      // 3000. Kept as written until he confirms; the site does not display this number.
      { name: 'HickoryNut', level: 3 },
    ],
  },
]

/** Total number of levels across all stages (22). */
export const rankLevelCount = rankStages.reduce((sum, stage) => sum + stage.levels.length, 0)
