import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Compass,
  Heart,
  Search,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { SUIT_LABELS, TAROT_CARDS } from '../data/cards'
import type { MasteryStatus, SuitType, TarotCard } from '../types/tarot'
import { TarotCardFace } from './TarotCardFace'

interface LibraryViewProps {
  mastery: Record<string, MasteryStatus>
}

type SuitFilter = 'all' | SuitType

const FILTER_OPTIONS: { id: SuitFilter; label: string; count: number }[] = [
  { id: 'all', label: '全部', count: 78 },
  { id: 'major', label: '大阿尔卡那', count: 22 },
  { id: 'wands', label: '权杖 · 火', count: 14 },
  { id: 'cups', label: '圣杯 · 水', count: 14 },
  { id: 'swords', label: '宝剑 · 风', count: 14 },
  { id: 'pentacles', label: '星币 · 土', count: 14 },
]

export function LibraryView({ mastery }: LibraryViewProps) {
  const [suitFilter, setSuitFilter] = useState<SuitFilter>('all')
  const [query, setQuery] = useState('')
  const [activeCardId, setActiveCardId] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'upright' | 'reversed'>('upright')

  const filteredCards = useMemo(() => {
    const q = query.trim().toLowerCase()
    return TAROT_CARDS.filter((card) => {
      if (suitFilter !== 'all' && card.suit !== suitFilter) return false
      if (!q) return true
      const haystack = [
        card.name,
        card.enName,
        card.element,
        card.astrology ?? '',
        ...card.upright.keywords,
        ...card.reversed.keywords,
        card.upright.summary,
        card.reversed.summary,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [suitFilter, query])

  const activeIndex = useMemo(
    () => (activeCardId ? filteredCards.findIndex((c) => c.id === activeCardId) : -1),
    [activeCardId, filteredCards],
  )
  const activeCard: TarotCard | null = activeIndex >= 0 ? filteredCards[activeIndex] : null

  useEffect(() => {
    if (!activeCard) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveCardId(null)
      if (e.key === 'ArrowLeft' && activeIndex > 0) {
        setActiveCardId(filteredCards[activeIndex - 1].id)
      }
      if (e.key === 'ArrowRight' && activeIndex < filteredCards.length - 1) {
        setActiveCardId(filteredCards[activeIndex + 1].id)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeCard, activeIndex, filteredCards])

  const openCard = (cardId: string) => {
    setViewMode('upright')
    setActiveCardId(cardId)
  }

  return (
    <div className="animate-fade-up mx-auto w-full max-w-6xl space-y-6">
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#d4b06a]/18 bg-[#0d1527]/72 p-4 backdrop-blur-sm sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((opt) => {
            const active = suitFilter === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSuitFilter(opt.id)}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs transition-all ${
                  active
                    ? 'border-[#d4b06a]/70 bg-[#d4b06a]/16 text-[#f4dfb4]'
                    : 'border-white/10 bg-white/[0.02] text-[#9aa4b8] hover:border-[#d4b06a]/35 hover:text-[#e5dbc6]'
                }`}
              >
                {opt.label}
                <span className="ml-1 text-[10px] opacity-65">{opt.count}</span>
              </button>
            )
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7c879f]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索牌名、英文或关键词…"
            className="w-full rounded-full border border-white/12 bg-[#070c17]/80 py-2 pl-9 pr-8 text-xs text-[#f3ead6] placeholder:text-[#68738a] focus:border-[#d4b06a]/60 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="清空搜索"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#7c879f] hover:text-[#efe7d6]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between px-1 text-xs text-[#8f9ab0]">
        <span>共显示 {filteredCards.length} 张牌</span>
        <span>点击任意牌查看正逆位详细对照与画面意象</span>
      </div>

      {/* Card Grid */}
      {filteredCards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[#0d1527]/40 py-16 text-center text-sm text-[#8f9ab0]">
          没有找到符合「{query}」的塔罗牌，换个关键词试试吧。
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {filteredCards.map((card) => {
            const status = mastery[card.id]
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => openCard(card.id)}
                className="group flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-white/[0.06] bg-[#0d1527]/55 p-2.5 text-center transition-all hover:border-[#d4b06a]/45 hover:bg-[#131d36]/80"
              >
                <div className="relative aspect-[3/5] w-full overflow-hidden rounded-lg">
                  <TarotCardFace card={card} isReversed={false} className="h-full w-full" />
                  {status && (
                    <span
                      className={`absolute right-1.5 top-1.5 rounded-full px-1.5 py-0.5 text-[9px] font-medium backdrop-blur-sm ${
                        status === 'mastered'
                          ? 'bg-[#d4b06a]/85 text-[#0b1020]'
                          : 'bg-[#c97e6f]/85 text-[#fff4f0]'
                      }`}
                    >
                      {status === 'mastered' ? '已掌握' : '待复习'}
                    </span>
                  )}
                </div>
                <div className="w-full space-y-0.5">
                  <div className="font-serif-sc truncate text-sm text-[#f1e7d3] group-hover:text-[#fae8c3]">
                    {card.name}
                  </div>
                  <div className="truncate text-[10px] text-[#8f9ab0]">
                    {card.upright.keywords.slice(0, 2).join(' · ')}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}

      {/* Side-by-side Card Detail Modal */}
      {activeCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setActiveCardId(null)}
        >
          <div
            className="animate-fade-up relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#d4b06a]/35 bg-[#0b1224] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.65)] sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveCardId(null)}
              aria-label="关闭详情"
              className="absolute right-4 top-4 cursor-pointer rounded-full border border-white/12 p-1.5 text-[#9aa4b8] transition-colors hover:border-[#d4b06a]/50 hover:text-[#f0d8a8]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-8">
              {/* Left: Card visual */}
              <div className="mx-auto flex shrink-0 flex-col items-center gap-3 md:mx-0 md:w-[220px]">
                <div className="h-[340px] w-[200px]">
                  <TarotCardFace
                    card={activeCard}
                    isReversed={viewMode === 'reversed'}
                    className="h-full w-full"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={activeIndex <= 0}
                    onClick={() => setActiveCardId(filteredCards[activeIndex - 1].id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/12 px-3 py-1 text-xs text-[#9aa4b8] transition-colors hover:border-[#d4b06a]/45 hover:text-[#f0d8a8] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    上一张
                  </button>
                  <span className="text-[11px] text-[#7c879f]">
                    {activeIndex + 1}/{filteredCards.length}
                  </span>
                  <button
                    type="button"
                    disabled={activeIndex >= filteredCards.length - 1}
                    onClick={() => setActiveCardId(filteredCards[activeIndex + 1].id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/12 px-3 py-1 text-xs text-[#9aa4b8] transition-colors hover:border-[#d4b06a]/45 hover:text-[#f0d8a8] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    下一张
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Right: Upright / Reversed details */}
              <div className="min-w-0 flex-1 space-y-4 pr-2">
                <div className="space-y-1">
                  <div className="text-[11px] tracking-[0.16em] text-[#d4b06a]">
                    {SUIT_LABELS[activeCard.suit]}
                    {activeCard.astrology ? ` · ${activeCard.astrology}` : ''}
                    {` · ${activeCard.numeral}`}
                  </div>
                  <h3 className="font-serif-sc text-2xl text-[#f5ecd9]">
                    {activeCard.name}
                    <span className="ml-2 text-sm font-normal tracking-wider text-[#8f9ab0]">
                      {activeCard.enName}
                    </span>
                  </h3>
                </div>

                {/* Orientation switcher */}
                <div className="inline-flex overflow-hidden rounded-full border border-white/12 bg-[#070c17] text-xs">
                  <button
                    type="button"
                    onClick={() => setViewMode('upright')}
                    className={`cursor-pointer px-4 py-1.5 transition-colors ${
                      viewMode === 'upright'
                        ? 'bg-[#d4b06a]/22 text-[#f4dfb4]'
                        : 'text-[#8f9ab0] hover:text-[#e5dbc6]'
                    }`}
                  >
                    正位解读
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('reversed')}
                    className={`cursor-pointer border-l border-white/10 px-4 py-1.5 transition-colors ${
                      viewMode === 'reversed'
                        ? 'bg-[#c97e6f]/22 text-[#f4c0b6]'
                        : 'text-[#8f9ab0] hover:text-[#e5dbc6]'
                    }`}
                  >
                    逆位解读
                  </button>
                </div>

                {(() => {
                  const reading =
                    viewMode === 'reversed' ? activeCard.reversed : activeCard.upright
                  return (
                    <div className="space-y-4">
                      <div className="flex flex-wrap gap-1.5">
                        {reading.keywords.map((kw) => (
                          <span
                            key={kw}
                            className={`rounded-full border px-2.5 py-0.5 text-xs ${
                              viewMode === 'reversed'
                                ? 'border-[#c97e6f]/30 bg-[#c97e6f]/[0.08] text-[#f0beb4]'
                                : 'border-[#d4b06a]/28 bg-[#d4b06a]/[0.08] text-[#ead5aa]'
                            }`}
                          >
                            {kw}
                          </span>
                        ))}
                      </div>

                      <p className="text-sm leading-relaxed text-[#e8dfcc]">
                        {reading.summary}
                      </p>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        <div className="rounded-xl border border-white/[0.06] bg-[#080d1a]/65 p-3">
                          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-[#e0b8ab]">
                            <Heart className="h-3 w-3" />
                            感情关系
                          </div>
                          <p className="text-xs leading-relaxed text-[#c6cedc]">
                            {reading.love}
                          </p>
                        </div>
                        <div className="rounded-xl border border-white/[0.06] bg-[#080d1a]/65 p-3">
                          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-[#c5d3ea]">
                            <Briefcase className="h-3 w-3" />
                            事业学业
                          </div>
                          <p className="text-xs leading-relaxed text-[#c6cedc]">
                            {reading.career}
                          </p>
                        </div>
                        <div className="rounded-xl border border-white/[0.06] bg-[#080d1a]/65 p-3">
                          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-[#e2c68c]">
                            <Compass className="h-3 w-3" />
                            行动建议
                          </div>
                          <p className="text-xs leading-relaxed text-[#c6cedc]">
                            {reading.action}
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                })()}

                <div className="space-y-2 border-t border-white/[0.06] pt-3 text-xs leading-relaxed">
                  <p className="text-[#99a5bb]">
                    <span className="text-[#c5b694]">画面意象：</span>
                    {activeCard.symbolism}
                  </p>
                  <div className="rounded-xl border-l-2 border-[#d4b06a]/50 bg-[#080d1a]/60 px-3.5 py-2.5 text-[#c2cbd9]">
                    <span className="text-[#e3c78e]">觉察提问：</span>
                    {activeCard.advice}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
