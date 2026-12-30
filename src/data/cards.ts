import type { TarotCard } from '../types/tarot'
import { MAJOR_ARCANA } from './majorArcana'
import { WANDS_CARDS } from './minorWands'
import { CUPS_CARDS } from './minorCups'
import { SWORDS_CARDS } from './minorSwords'
import { PENTACLES_CARDS } from './minorPentacles'

export const TAROT_CARDS: TarotCard[] = [
  ...MAJOR_ARCANA,
  ...WANDS_CARDS,
  ...CUPS_CARDS,
  ...SWORDS_CARDS,
  ...PENTACLES_CARDS,
]

export const SUIT_LABELS: Record<TarotCard['suit'], string> = {
  major: '大阿尔卡那',
  wands: '权杖 · 火',
  cups: '圣杯 · 水',
  swords: '宝剑 · 风',
  pentacles: '星币 · 土',
}

export function getCardImageUrl(cardId: string): string {
  return `${import.meta.env.BASE_URL}cards/${cardId}.jpg`
}
