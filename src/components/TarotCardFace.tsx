import { useState } from 'react'
import { getCardImageUrl } from '../data/cards'
import type { TarotCard } from '../types/tarot'

interface TarotCardFaceProps {
  card: TarotCard
  isReversed: boolean
  className?: string
}

const SUIT_GLYPH: Record<TarotCard['suit'], string> = {
  major: '✧',
  wands: '🜂',
  cups: '🜄',
  swords: '🜁',
  pentacles: '🜃',
}

export function TarotCardFace({ card, isReversed, className = '' }: TarotCardFaceProps) {
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-[#d4b06a]/55 bg-[#11192d] shadow-[0_12px_32px_rgba(0,0,0,0.55)] ${className}`}
    >
      <div className={`h-full w-full ${isReversed ? 'rotate-180' : ''}`}>
        {!imgFailed ? (
          <img
            src={getCardImageUrl(card.id)}
            alt={`${card.name}${isReversed ? '（逆位）' : '（正位）'}`}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-between bg-gradient-to-b from-[#17213a] via-[#0f1629] to-[#17213a] p-3 text-center">
            <span className="font-serif-sc text-[11px] tracking-[0.25em] text-[#d4b06a]/80">
              {card.numeral}
            </span>
            <div className="flex flex-col items-center gap-2">
              <span className="text-3xl text-[#e7ca8d]/85">{SUIT_GLYPH[card.suit]}</span>
              <span className="font-serif-sc text-base font-semibold tracking-wider text-[#f3ead6]">
                {card.name}
              </span>
              <span className="text-[10px] tracking-[0.12em] text-[#9aa4b8]">
                {card.enName}
              </span>
            </div>
            <span className="text-[10px] tracking-[0.2em] text-[#d4b06a]/70">
              {card.element}元素
            </span>
          </div>
        )}
      </div>

      {/* Subtle gold inner vignette so RWS scan blends cleanly into dark UI */}
      <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-[#d4b06a]/25" />
    </div>
  )
}
