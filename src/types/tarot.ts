export type ArcanaType = 'major' | 'minor'

export type SuitType = 'major' | 'wands' | 'cups' | 'swords' | 'pentacles'

export interface CardOrientationReading {
  keywords: [string, string, string]
  /** 2-3 sentence nuanced core interpretation */
  summary: string
  /** Relationship / emotional context */
  love: string
  /** Work / study / project context */
  career: string
  /** Concrete tip or gentle reminder */
  action: string
}

export interface TarotCard {
  id: string
  numeral: string
  name: string
  enName: string
  arcana: ArcanaType
  suit: SuitType
  number: number
  element: string
  astrology?: string
  /** Key visual symbols on the 1909 Rider-Waite-Smith artwork */
  symbolism: string
  upright: CardOrientationReading
  reversed: CardOrientationReading
  /** Open reflection question for journaling */
  advice: string
}

export interface DrawnCard {
  card: TarotCard
  positionIndex: number
  positionName: string
  positionMeaning: string
  isReversed: boolean
  isRevealed: boolean
}

export type SpreadId = 'single' | 'three' | 'choice' | 'relationship'

export interface SpreadPosition {
  name: string
  meaning: string
  group?: 'center' | 'a' | 'b'
}

export interface SpreadPreset {
  id: string
  label: string
  positions: SpreadPosition[]
}

export interface SpreadDefinition {
  id: SpreadId
  name: string
  shortDesc: string
  cardCount: number
  bestFor: string
  positions: SpreadPosition[]
  presets?: SpreadPreset[]
}

export type QuestionCategoryId = 'love' | 'career' | 'decision' | 'growth' | 'daily'

export interface QuestionCategory {
  id: QuestionCategoryId
  label: string
  recommendedSpread: SpreadId
  recommendedPresetId?: string
  templates: string[]
}

export type DeckScope = 'all' | 'major'

export type NavTab = 'draw' | 'library' | 'practice' | 'journal'

export type MasteryStatus = 'mastered' | 'review'

export interface JournalCardSnapshot {
  cardId: string
  positionName: string
  positionMeaning: string
  isReversed: boolean
}

export interface JournalEntry {
  id: string
  createdAt: string
  source: 'draw' | 'practice'
  question: string
  spreadId: SpreadId
  spreadName: string
  presetLabel?: string
  deckScope: DeckScope
  allowReversed: boolean
  cards: JournalCardSnapshot[]
  /** User's own interpretation written during practice or draw */
  note: string
  /** Follow-up outcome / reflection written later */
  reflection: string
}

