import { ArrowLeft, Shuffle } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { SpreadPosition, TarotCard } from '../types/tarot'
import { CardBack } from './CardBack'

interface DrawStageProps {
  question: string
  spreadName: string
  presetLabel?: string
  positions: SpreadPosition[]
  deck: TarotCard[]
  pickedIndices: number[]
  onPickCard: (deckIndex: number) => void
  onQuickDraw: () => void
  onReshuffle: () => void
  onBack: () => void
}

export function DrawStage({
  question,
  spreadName,
  presetLabel,
  positions,
  deck,
  pickedIndices,
  onPickCard,
  onQuickDraw,
  onReshuffle,
  onBack,
}: DrawStageProps) {
  const [isShuffling, setIsShuffling] = useState(true)
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  )

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth < 768)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    setIsShuffling(true)
    setHoveredIdx(null)
    const timer = window.setTimeout(() => setIsShuffling(false), 950)
    return () => window.clearTimeout(timer)
  }, [deck])

  const nextPosIndex = pickedIndices.length
  const nextPosition = positions[nextPosIndex]
  const isComplete = nextPosIndex >= positions.length

  const total = deck.length
  const isMajorOnly = total <= 24

  // Arc parameters: single continuous sweeping semicircle with zero horizontal scroll
  const maxAngleDeg = isMajorOnly ? (isCompact ? 30 : 38) : isCompact ? 34 : 44
  const arcDropPx = isMajorOnly ? (isCompact ? 62 : 112) : isCompact ? 82 : 152
  const halfSpanPct = isMajorOnly ? (isCompact ? 37 : 37) : isCompact ? 42.5 : 44.5
  const topOffsetPx = isCompact ? 36 : 44
  const stageHeightPx = isMajorOnly
    ? isCompact
      ? 210
      : 315
    : isCompact
      ? 218
      : 342

  const cardWidth = isMajorOnly
    ? isCompact
      ? 'clamp(44px, 11vw, 70px)'
      : 'clamp(76px, 6.2vw, 94px)'
    : isCompact
      ? 'clamp(34px, 8.2vw, 52px)'
      : 'clamp(56px, 5vw, 70px)'

  const cardHeight = isMajorOnly
    ? isCompact
      ? 'clamp(74px, 18.5vw, 118px)'
      : 'clamp(128px, 10.5vw, 158px)'
    : isCompact
      ? 'clamp(58px, 14vw, 88px)'
      : 'clamp(96px, 8.4vw, 118px)'

  return (
    <div className="animate-fade-up mx-auto w-full space-y-5">
      {/* Top context bar */}
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d4b06a]/18 bg-[#0d1527]/70 px-5 py-3 backdrop-blur-sm">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#9aa4b8] transition-colors hover:text-[#f0d8a8]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          返回修改
        </button>

        <div className="text-center">
          <div className="text-[11px] tracking-[0.16em] text-[#d4b06a]/85">
            {spreadName}
            {presetLabel ? ` · ${presetLabel}` : ''}
          </div>
          <p className="mt-0.5 max-w-xl truncate text-sm text-[#efe7d6]">
            {question.trim() || '静心感受此刻，抽取你的指引牌'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReshuffle}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/12 px-3 py-1.5 text-xs text-[#9aa4b8] transition-colors hover:border-[#d4b06a]/40 hover:text-[#f0d8a8]"
          >
            <Shuffle className="h-3 w-3" />
            重洗
          </button>
          <button
            type="button"
            disabled={isShuffling || isComplete}
            onClick={onQuickDraw}
            className="cursor-pointer rounded-full border border-[#d4b06a]/45 bg-[#d4b06a]/10 px-3 py-1.5 text-xs text-[#f0d8a8] transition-colors hover:bg-[#d4b06a]/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            随机抽齐
          </button>
        </div>
      </div>

      {/* Shuffle Animation OR Single Sweeping Arc Deck */}
      {isShuffling ? (
        <div className="mx-auto flex min-h-[340px] max-w-5xl flex-col items-center justify-center gap-7 rounded-2xl border border-[#d4b06a]/15 bg-[#0a1122]/60 py-10">
          <div className="relative h-40 w-28">
            <div className="animate-shuffle-left absolute inset-0">
              <CardBack className="h-full w-full" />
            </div>
            <div className="animate-shuffle-right absolute inset-0">
              <CardBack className="h-full w-full" />
            </div>
            <div className="animate-shuffle-center absolute inset-0">
              <CardBack className="h-full w-full" active />
            </div>
          </div>
          <p className="font-serif-sc text-sm tracking-[0.22em] text-[#d4b06a]/90">
            正在洗牌 · 请在心中默念你的问题
          </p>
        </div>
      ) : (
        <div className="relative overflow-x-clip rounded-2xl border border-[#d4b06a]/15 bg-[#0a1122]/55 px-2 pb-5 pt-5 sm:px-5 sm:pt-6">
          {/* Current position prompt */}
          <div className="text-center">
            {nextPosition ? (
              <p className="font-serif-sc text-sm tracking-[0.12em] text-[#f0d8a8]">
                请凭直觉从 {total} 张牌中点选第 {nextPosIndex + 1} 张：
                <span className="ml-1 text-[#fff2d6]">{nextPosition.name}</span>
              </p>
            ) : (
              <p className="font-serif-sc text-sm tracking-[0.16em] text-[#f0d8a8]">
                抽牌完成，正在展开牌阵…
              </p>
            )}
            <p className="mt-1 text-xs text-[#8f9ab0]">
              {hoveredIdx !== null && !pickedIndices.includes(hoveredIdx) && !isComplete
                ? `第 ${hoveredIdx + 1} 张牌 · 点击抽取`
                : nextPosition
                  ? nextPosition.meaning
                  : '即将进入解读页面'}
            </p>
          </div>

          {/* Single-row semicircle arc (all cards visible at once, no scrollbar) */}
          <div
            className="relative mx-auto mt-1 w-full select-none"
            style={{ height: `${stageHeightPx}px` }}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            {/* Subtle guiding arc hairline underneath the fan */}
            <svg
              viewBox="0 0 1000 220"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-2 h-full w-full opacity-35"
              aria-hidden="true"
            >
              <path
                d="M 45 205 Q 500 -45 955 205"
                fill="none"
                stroke="#d4b06a"
                strokeOpacity="0.45"
                strokeWidth="0.9"
                strokeDasharray="4 6"
              />
            </svg>

            {deck.map((card, i) => {
              const t = total <= 1 ? 0 : (i / (total - 1)) * 2 - 1 // -1 .. +1
              const angleDeg = t * maxAngleDeg
              const leftPct = 50 + t * halfSpanPct
              const topPx = topOffsetPx + t * t * arcDropPx
              const isPicked = pickedIndices.includes(i)
              const isHovered = hoveredIdx === i && !isPicked && !isComplete

              const baseTransform = `translateX(-50%) rotate(${angleDeg.toFixed(2)}deg)`
              const activeTransform = isHovered
                ? `${baseTransform} translateY(-26px) scale(1.06)`
                : isPicked
                  ? `${baseTransform} translateY(14px) scale(0.92)`
                  : baseTransform

              return (
                <button
                  key={card.id}
                  type="button"
                  disabled={isPicked || isComplete}
                  onMouseEnter={() => setHoveredIdx(i)}
                  onFocus={() => setHoveredIdx(i)}
                  onBlur={() => setHoveredIdx((prev) => (prev === i ? null : prev))}
                  onClick={() => onPickCard(i)}
                  aria-label={`选择第 ${i + 1} 张牌`}
                  style={{
                    left: `${leftPct.toFixed(3)}%`,
                    top: `${topPx.toFixed(1)}px`,
                    width: cardWidth,
                    height: cardHeight,
                    transform: activeTransform,
                    transformOrigin: 'center 70%',
                    zIndex: isHovered ? 120 : i + 1,
                  }}
                  className={`absolute cursor-pointer rounded-xl transition-[transform,opacity] duration-200 ease-out focus:outline-none ${
                    isPicked ? 'pointer-events-none opacity-15' : ''
                  }`}
                >
                  <CardBack className="h-full w-full" active={isHovered} />
                </button>
              )
            })}
          </div>

          {/* Progress slots */}
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5 pt-2">
            {positions.map((pos, idx) => {
              const filled = idx < pickedIndices.length
              const isCurrent = idx === pickedIndices.length
              return (
                <div
                  key={pos.name}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs transition-all ${
                    filled
                      ? 'border-[#d4b06a]/65 bg-[#d4b06a]/15 text-[#f7e5be]'
                      : isCurrent
                        ? 'border-[#d4b06a]/45 bg-[#121c33]/80 text-[#e8d4a7]'
                        : 'border-white/[0.08] bg-white/[0.02] text-[#6d7890]'
                  }`}
                >
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${
                      filled
                        ? 'bg-[#d4b06a] font-semibold text-[#0b1020]'
                        : 'border border-current/40'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span>{pos.name}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
