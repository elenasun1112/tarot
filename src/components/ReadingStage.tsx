import { Briefcase, Check, Compass, Copy, Eye, Heart, RotateCcw, Sparkles } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { SUIT_LABELS } from '../data/cards'
import type { DeckScope, DrawnCard, SpreadDefinition } from '../types/tarot'
import { buildReadingPrompt } from '../utils/prompt'
import { CardBack } from './CardBack'
import { TarotCardFace } from './TarotCardFace'

interface ReadingStageProps {
  question: string
  spread: SpreadDefinition
  presetLabel?: string
  deckScope: DeckScope
  allowReversed: boolean
  drawnCards: DrawnCard[]
  isSavedToJournal?: boolean
  onOpenJournal?: () => void
  onRevealCard: (positionIndex: number) => void
  onRevealAll: () => void
  onRedrawSame: () => void
  onNewQuestion: () => void
}

function FlipCardSlot({
  item,
  sizeClass,
  isSelected,
  onClick,
}: {
  item: DrawnCard
  sizeClass: string
  isSelected?: boolean
  onClick: () => void
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={onClick}
        className={`card-scene group cursor-pointer rounded-xl focus:outline-none ${sizeClass} ${
          isSelected ? 'ring-2 ring-[#f0d8a8]/75 ring-offset-2 ring-offset-[#0a1122]' : ''
        }`}
        aria-label={
          item.isRevealed
            ? `${item.positionName}：${item.card.name}${item.isReversed ? '（逆位）' : '（正位）'}`
            : `翻开${item.positionName}`
        }
      >
        <div className={`card-inner ${item.isRevealed ? 'is-flipped' : ''}`}>
          <div className="card-face transition-transform duration-200 group-hover:-translate-y-1">
            <CardBack className="h-full w-full" active={!item.isRevealed} />
          </div>
          <div className="card-face card-face-front">
            <TarotCardFace card={item.card} isReversed={item.isReversed} className="h-full w-full" />
          </div>
        </div>
      </button>

      <div className="text-center">
        <div className="font-serif-sc text-[11px] tracking-[0.1em] text-[#d4b06a]">
          {item.positionName}
        </div>
        {item.isRevealed ? (
          <div className="mt-0.5 flex items-center justify-center gap-1 text-[11px] text-[#f0e7d5]">
            <span>{item.card.name}</span>
            <span
              className={`rounded px-1 py-0.5 text-[9px] leading-none ${
                item.isReversed
                  ? 'bg-[#c97e6f]/20 text-[#efb2a6]'
                  : 'bg-[#d4b06a]/15 text-[#eed49f]'
              }`}
            >
              {item.isReversed ? '逆' : '正'}
            </span>
          </div>
        ) : (
          <div className="mt-0.5 text-[10px] text-[#7c879f]">点击翻牌</div>
        )}
      </div>
    </div>
  )
}

function CardDetailPanel({
  item,
  isHighlighted,
  panelRef,
}: {
  item: DrawnCard
  isHighlighted: boolean
  panelRef: (el: HTMLElement | null) => void
}) {
  const [viewMode, setViewMode] = useState<'upright' | 'reversed'>(
    item.isReversed ? 'reversed' : 'upright',
  )

  const reading = viewMode === 'reversed' ? item.card.reversed : item.card.upright
  const isViewingDrawn = (viewMode === 'reversed') === item.isReversed

  return (
    <article
      ref={panelRef}
      className={`animate-fade-up scroll-mt-6 rounded-2xl border bg-[#0d1527]/78 p-5 transition-colors sm:p-6 ${
        isHighlighted
          ? 'border-[#e6c989]/60 shadow-[0_0_24px_rgba(212,176,106,0.12)]'
          : 'border-[#d4b06a]/18'
      }`}
    >
      <div className="space-y-4">
        {/* Card heading & metadata */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            {/* Show flipped preview thumbnail only when comparing the opposite orientation */}
            {!isViewingDrawn && (
              <div className="h-[88px] w-[52px] shrink-0 overflow-hidden rounded-lg">
                <TarotCardFace
                  card={item.card}
                  isReversed={viewMode === 'reversed'}
                  className="h-full w-full"
                />
              </div>
            )}
            <div>
              <span className="text-[11px] tracking-[0.14em] text-[#d4b06a]">
                {item.positionIndex + 1}. {item.positionName}
              </span>
              <h4 className="font-serif-sc mt-0.5 flex flex-wrap items-center gap-2 text-lg text-[#f5ecd9]">
                <span>{item.card.name}</span>
                <span className="text-xs font-normal tracking-wider text-[#8f9ab0]">
                  {item.card.enName}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-normal ${
                    item.isReversed
                      ? 'border border-[#c97e6f]/40 bg-[#c97e6f]/15 text-[#efb2a6]'
                      : 'border border-[#d4b06a]/40 bg-[#d4b06a]/12 text-[#eed49f]'
                  }`}
                >
                  本次：{item.isReversed ? '逆位' : '正位'}
                </span>
              </h4>
              <p className="mt-1 text-xs text-[#8f9ab0]">
                牌位含义：{item.positionMeaning}
                {!isViewingDrawn && (
                  <span className="ml-2 text-[#d4b06a]/85">· 正在对照另一面</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="text-[11px] text-[#8f9ab0]">
              {SUIT_LABELS[item.card.suit]}
              {item.card.astrology ? ` · ${item.card.astrology}` : ''}
            </div>

            {/* Upright / Reversed comparison toggle */}
            <div className="flex overflow-hidden rounded-full border border-white/12 bg-[#080d1a]/80 text-[11px]">
              <button
                type="button"
                onClick={() => setViewMode('upright')}
                className={`cursor-pointer px-3 py-1 transition-colors ${
                  viewMode === 'upright'
                    ? 'bg-[#d4b06a]/22 text-[#f4dfb4]'
                    : 'text-[#8f9ab0] hover:text-[#e5dbc6]'
                }`}
              >
                正位{!item.isReversed ? ' · 当前' : ''}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('reversed')}
                className={`cursor-pointer border-l border-white/10 px-3 py-1 transition-colors ${
                  viewMode === 'reversed'
                    ? 'bg-[#c97e6f]/22 text-[#f4c0b6]'
                    : 'text-[#8f9ab0] hover:text-[#e5dbc6]'
                }`}
              >
                逆位{item.isReversed ? ' · 当前' : ''}
              </button>
            </div>
          </div>
        </div>

        {/* Keywords */}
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

        {/* Core summary */}
        <p className="text-sm leading-relaxed text-[#e8dfcc]">{reading.summary}</p>

        {/* Love / Career / Action breakdown */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-xl border border-white/[0.06] bg-[#080d1a]/55 p-3">
            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-[#e0b8ab]">
              <Heart className="h-3 w-3" />
              感情关系
            </div>
            <p className="text-xs leading-relaxed text-[#c6cedc]">{reading.love}</p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#080d1a]/55 p-3">
            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-[#c5d3ea]">
              <Briefcase className="h-3 w-3" />
              事业学业
            </div>
            <p className="text-xs leading-relaxed text-[#c6cedc]">{reading.career}</p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#080d1a]/55 p-3">
            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-[#e2c68c]">
              <Compass className="h-3 w-3" />
              行动建议
            </div>
            <p className="text-xs leading-relaxed text-[#c6cedc]">{reading.action}</p>
          </div>
        </div>

        {/* Visual symbolism & journal prompt */}
        <div className="space-y-2 border-t border-white/[0.06] pt-3 text-xs leading-relaxed">
          <p className="text-[#99a5bb]">
            <span className="text-[#c5b694]">画面意象：</span>
            {item.card.symbolism}
          </p>
          <div className="rounded-xl border-l-2 border-[#d4b06a]/50 bg-[#080d1a]/60 px-3.5 py-2.5 text-[#c2cbd9]">
            <span className="text-[#e3c78e]">觉察提问：</span>
            {item.card.advice}
          </div>
        </div>
      </div>
    </article>
  )
}

export function ReadingStage({
  question,
  spread,
  presetLabel,
  deckScope,
  allowReversed,
  drawnCards,
  isSavedToJournal = false,
  onOpenJournal,
  onRevealCard,
  onRevealAll,
  onRedrawSame,
  onNewQuestion,
}: ReadingStageProps) {
  const [copied, setCopied] = useState(false)
  const [selectedPos, setSelectedPos] = useState<number | null>(null)
  const panelRefs = useRef<Record<number, HTMLElement | null>>({})

  const revealedCards = drawnCards.filter((c) => c.isRevealed)
  const allRevealed = revealedCards.length === drawnCards.length

  const summary = useMemo(() => {
    const majorCount = revealedCards.filter((c) => c.card.arcana === 'major').length
    const reversedCount = revealedCards.filter((c) => c.isReversed).length
    const elementCounts: Record<string, number> = {}
    for (const c of revealedCards) {
      elementCounts[c.card.element] = (elementCounts[c.card.element] ?? 0) + 1
    }
    const dominantEntry = Object.entries(elementCounts).sort((a, b) => b[1] - a[1])[0]
    return {
      majorCount,
      reversedCount,
      dominantElement: dominantEntry ? dominantEntry[0] : null,
    }
  }, [revealedCards])

  const handleSlotClick = (item: DrawnCard) => {
    if (!item.isRevealed) {
      onRevealCard(item.positionIndex)
      setSelectedPos(item.positionIndex)
    } else {
      setSelectedPos(item.positionIndex)
      const target = panelRefs.current[item.positionIndex]
      target?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }

  const handleCopyPrompt = async () => {
    const prompt = buildReadingPrompt({
      question,
      spread,
      presetLabel,
      allowReversed,
      deckScopeLabel: deckScope === 'major' ? '仅大阿尔卡那（22张）' : '完整 78 张韦特塔罗',
      drawnCards,
    })
    try {
      await navigator.clipboard.writeText(prompt)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2600)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = prompt
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2600)
    }
  }

  return (
    <div className="animate-fade-up mx-auto w-full space-y-6">
      {/* Header summary */}
      <div className="flex flex-col items-center justify-between gap-4 border-b border-[#d4b06a]/15 pb-5 text-center sm:flex-row sm:text-left">
        <div>
          <div className="text-[11px] tracking-[0.18em] text-[#d4b06a]/90">
            {spread.name}
            {presetLabel ? ` · ${presetLabel}` : ''}
          </div>
          <h2 className="font-serif-sc mt-1 text-lg text-[#f5ecd9] sm:text-xl">
            {question.trim() || '当下的能量与指引'}
          </h2>
        </div>

        {!allRevealed ? (
          <button
            type="button"
            onClick={onRevealAll}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#d4b06a]/65 bg-[#d4b06a]/15 px-5 py-2 text-xs tracking-wider text-[#f7e5be] transition-all hover:bg-[#d4b06a]/25"
          >
            <Eye className="h-3.5 w-3.5" />
            全部翻开
          </button>
        ) : (
          <div className="flex flex-wrap justify-center gap-2 text-[11px] text-[#b4bece]">
            <span className="rounded-full border border-[#d4b06a]/25 bg-[#0f182c]/80 px-3 py-1">
              大阿卡那 {summary.majorCount} / {drawnCards.length}
            </span>
            {summary.dominantElement && (
              <span className="rounded-full border border-[#d4b06a]/25 bg-[#0f182c]/80 px-3 py-1">
                主导：{summary.dominantElement}元素
              </span>
            )}
            {allowReversed && (
              <span className="rounded-full border border-[#d4b06a]/25 bg-[#0f182c]/80 px-3 py-1">
                逆位 {summary.reversedCount} 张
              </span>
            )}
          </div>
        )}
      </div>

      {/* Main Side-by-Side Layout: Left = Card Spread (sticky on desktop), Right = Readings */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
        {/* LEFT: Visual Spread Table */}
        <aside className="w-full shrink-0 rounded-2xl border border-[#d4b06a]/15 bg-[#0a1122]/65 px-4 py-6 sm:px-6 lg:sticky lg:top-6 lg:w-[430px] xl:w-[470px]">
          {spread.id === 'single' && (
            <div className="flex flex-col items-center justify-center py-2">
              <FlipCardSlot
                item={drawnCards[0]}
                sizeClass="h-[340px] w-[200px] sm:h-[380px] sm:w-[224px]"
                isSelected={false}
                onClick={() => handleSlotClick(drawnCards[0])}
              />
            </div>
          )}

          {spread.id === 'three' && (
            <div className="flex flex-wrap items-start justify-center gap-3.5 py-2 sm:gap-5 lg:gap-3.5 xl:gap-5">
              {drawnCards.map((item) => (
                <FlipCardSlot
                  key={item.positionIndex}
                  item={item}
                  sizeClass="h-[195px] w-[114px] sm:h-[212px] sm:w-[124px] lg:h-[190px] lg:w-[112px] xl:h-[212px] xl:w-[124px]"
                  isSelected={selectedPos === item.positionIndex && item.isRevealed}
                  onClick={() => handleSlotClick(item)}
                />
              ))}
            </div>
          )}

          {spread.id === 'choice' && drawnCards.length === 5 && (
            <div className="space-y-5">
              <div className="flex justify-center">
                <FlipCardSlot
                  item={drawnCards[0]}
                  sizeClass="h-[154px] w-[90px] sm:h-[168px] sm:w-[98px]"
                  isSelected={selectedPos === 0 && drawnCards[0].isRevealed}
                  onClick={() => handleSlotClick(drawnCards[0])}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.015] p-3">
                  <span className="text-[11px] tracking-[0.14em] text-[#d4b06a]/80">
                    选择 A
                  </span>
                  <div className="flex justify-center gap-2.5">
                    <FlipCardSlot
                      item={drawnCards[1]}
                      sizeClass="h-[132px] w-[76px] xl:h-[148px] xl:w-[86px]"
                      isSelected={selectedPos === 1 && drawnCards[1].isRevealed}
                      onClick={() => handleSlotClick(drawnCards[1])}
                    />
                    <FlipCardSlot
                      item={drawnCards[2]}
                      sizeClass="h-[132px] w-[76px] xl:h-[148px] xl:w-[86px]"
                      isSelected={selectedPos === 2 && drawnCards[2].isRevealed}
                      onClick={() => handleSlotClick(drawnCards[2])}
                    />
                  </div>
                </div>
                <div className="flex flex-col items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.015] p-3">
                  <span className="text-[11px] tracking-[0.14em] text-[#d4b06a]/80">
                    选择 B
                  </span>
                  <div className="flex justify-center gap-2.5">
                    <FlipCardSlot
                      item={drawnCards[3]}
                      sizeClass="h-[132px] w-[76px] xl:h-[148px] xl:w-[86px]"
                      isSelected={selectedPos === 3 && drawnCards[3].isRevealed}
                      onClick={() => handleSlotClick(drawnCards[3])}
                    />
                    <FlipCardSlot
                      item={drawnCards[4]}
                      sizeClass="h-[132px] w-[76px] xl:h-[148px] xl:w-[86px]"
                      isSelected={selectedPos === 4 && drawnCards[4].isRevealed}
                      onClick={() => handleSlotClick(drawnCards[4])}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {spread.id === 'relationship' && drawnCards.length === 5 && (
            <div className="space-y-5 py-1">
              <div className="flex items-start justify-center gap-3.5 xl:gap-5">
                {[drawnCards[0], drawnCards[2], drawnCards[1]].map((item) => (
                  <FlipCardSlot
                    key={item.positionIndex}
                    item={item}
                    sizeClass="h-[164px] w-[96px] xl:h-[180px] xl:w-[106px]"
                    isSelected={selectedPos === item.positionIndex && item.isRevealed}
                    onClick={() => handleSlotClick(item)}
                  />
                ))}
              </div>
              <div className="flex items-start justify-center gap-6 xl:gap-9">
                {[drawnCards[3], drawnCards[4]].map((item) => (
                  <FlipCardSlot
                    key={item.positionIndex}
                    item={item}
                    sizeClass="h-[164px] w-[96px] xl:h-[180px] xl:w-[106px]"
                    isSelected={selectedPos === item.positionIndex && item.isRevealed}
                    onClick={() => handleSlotClick(item)}
                  />
                ))}
              </div>
            </div>
          )}

          {spread.id !== 'single' && revealedCards.length > 0 && (
            <p className="mt-5 border-t border-white/[0.06] pt-3 text-center text-[11px] text-[#7c879f]">
              点击已翻开的牌，可定位到右侧对应解读
            </p>
          )}
        </aside>

        {/* RIGHT: Detailed Card Interpretations */}
        <section className="min-w-0 flex-1 space-y-4">
          {revealedCards.length === 0 ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-[#d4b06a]/22 bg-[#0d1527]/40 px-6 py-12 text-center lg:min-h-[420px]">
              <Sparkles className="h-6 w-6 text-[#d4b06a]/70" />
              <div className="space-y-1.5">
                <p className="font-serif-sc text-base tracking-[0.12em] text-[#f0d8a8]">
                  等待翻牌揭示
                </p>
                <p className="text-xs leading-relaxed text-[#8f9ab0]">
                  点击左侧任意一张牌背逐张翻开，或点击「全部翻开」一次查看完整解读。
                </p>
              </div>
              <button
                type="button"
                onClick={onRevealAll}
                className="mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#d4b06a]/65 bg-[#d4b06a]/15 px-5 py-2 text-xs tracking-wider text-[#f7e5be] transition-all hover:bg-[#d4b06a]/25"
              >
                <Eye className="h-3.5 w-3.5" />
                全部翻开
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <h3 className="font-serif-sc text-base tracking-[0.14em] text-[#f0d8a8]">
                  牌位解读
                </h3>
                <span className="text-xs text-[#8f9ab0]">
                  {!allRevealed
                    ? `已翻开 ${revealedCards.length} / ${drawnCards.length} 张`
                    : '右上角可切换正逆位对照学习'}
                </span>
              </div>

              <div className="space-y-4">
                {revealedCards.map((item) => (
                  <CardDetailPanel
                    key={`${item.positionIndex}-${item.card.id}`}
                    item={item}
                    isHighlighted={
                      spread.id !== 'single' && selectedPos === item.positionIndex
                    }
                    panelRef={(el) => {
                      panelRefs.current[item.positionIndex] = el
                    }}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {/* Action Footer */}
      <div className="space-y-3 border-t border-[#d4b06a]/15 pt-6">
        {isSavedToJournal && onOpenJournal && (
          <div className="text-center text-xs text-[#9aa4b8]">
            已自动存入本地抽牌日记
            <button
              type="button"
              onClick={onOpenJournal}
              className="ml-2 cursor-pointer text-[#e3c78e] underline-offset-2 hover:underline"
            >
              前往复盘记笔记
            </button>
          </div>
        )}
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
        {allRevealed && (
          <button
            type="button"
            onClick={handleCopyPrompt}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#d4b06a]/80 bg-gradient-to-r from-[#d4b06a]/25 via-[#e0be78]/30 to-[#d4b06a]/25 px-6 py-2.5 text-xs font-medium tracking-wider text-[#f9ebd0] transition-all hover:border-[#f0d8a8] hover:shadow-[0_0_24px_rgba(212,176,106,0.25)]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#f0d8a8]" />
                已复制解牌 Prompt（可粘贴给 AI）
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#f0d8a8]" />
                一键复制解牌 Prompt
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onRedrawSame}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-5 py-2.5 text-xs tracking-wider text-[#d5cbb6] transition-colors hover:border-[#d4b06a]/45 hover:text-[#f5e7c6]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          同问题重抽
        </button>

        <button
          type="button"
          onClick={onNewQuestion}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-5 py-2.5 text-xs tracking-wider text-[#d5cbb6] transition-colors hover:border-[#d4b06a]/45 hover:text-[#f5e7c6]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          换个问题
        </button>
        </div>
      </div>
    </div>
  )
}
