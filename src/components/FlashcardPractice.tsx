import { CheckCircle2, Eye, RotateCw, Shuffle } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { SUIT_LABELS, TAROT_CARDS } from '../data/cards'
import type { MasteryStatus, SuitType } from '../types/tarot'
import { randomBoolean, shuffleDeck } from '../utils/shuffle'
import { TarotCardFace } from './TarotCardFace'

interface FlashcardPracticeProps {
  mastery: Record<string, MasteryStatus>
  onMarkMastery: (cardId: string, status: MasteryStatus) => void
  onResetMastery: () => void
}

type PracticeScope = 'all' | SuitType
type OrientationMode = 'random' | 'upright' | 'reversed'

const SCOPE_OPTIONS: { id: PracticeScope; label: string }[] = [
  { id: 'all', label: '全部 78 张' },
  { id: 'major', label: '仅大牌 22 张' },
  { id: 'wands', label: '权杖' },
  { id: 'cups', label: '圣杯' },
  { id: 'swords', label: '宝剑' },
  { id: 'pentacles', label: '星币' },
]

export function FlashcardPractice({
  mastery,
  onMarkMastery,
  onResetMastery,
}: FlashcardPracticeProps) {
  const [scope, setScope] = useState<PracticeScope>('major')
  const [orientationMode, setOrientationMode] = useState<OrientationMode>('random')
  const [onlyUnmastered, setOnlyUnmastered] = useState(false)

  const [queue, setQueue] = useState<{ id: string; isReversed: boolean }[]>([])
  const [cursor, setCursor] = useState(0)
  const [revealed, setRevealed] = useState(false)

  const pool = useMemo(() => {
    return TAROT_CARDS.filter((card) => {
      if (scope !== 'all' && card.suit !== scope) return false
      if (onlyUnmastered && mastery[card.id] === 'mastered') return false
      return true
    })
  }, [scope, onlyUnmastered, mastery])

  const buildQueue = useCallback(() => {
    const shuffled = shuffleDeck(pool).map((card) => ({
      id: card.id,
      isReversed:
        orientationMode === 'random'
          ? randomBoolean()
          : orientationMode === 'reversed',
    }))
    setQueue(shuffled)
    setCursor(0)
    setRevealed(false)
  }, [pool, orientationMode])

  useEffect(() => {
    buildQueue()
    // Rebuild only when filter settings change (not on every mastery mark)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope, orientationMode, onlyUnmastered])

  const currentItem = queue[cursor]
  const currentCard = currentItem
    ? TAROT_CARDS.find((c) => c.id === currentItem.id) ?? null
    : null

  const scopeCards = useMemo(
    () => (scope === 'all' ? TAROT_CARDS : TAROT_CARDS.filter((c) => c.suit === scope)),
    [scope],
  )
  const masteredCount = scopeCards.filter((c) => mastery[c.id] === 'mastered').length
  const reviewCount = scopeCards.filter((c) => mastery[c.id] === 'review').length

  const goNext = useCallback(() => {
    if (cursor < queue.length - 1) {
      setCursor((c) => c + 1)
      setRevealed(false)
    } else {
      setCursor(queue.length)
      setRevealed(false)
    }
  }, [cursor, queue.length])

  const handleMark = useCallback(
    (status: MasteryStatus) => {
      if (!currentCard) return
      onMarkMastery(currentCard.id, status)
      goNext()
    },
    [currentCard, goNext, onMarkMastery],
  )

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return
      }
      if (!currentCard) return
      if (e.code === 'Space') {
        e.preventDefault()
        setRevealed((v) => !v)
      } else if (revealed && e.key === '1') {
        handleMark('review')
      } else if (revealed && e.key === '2') {
        handleMark('mastered')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [currentCard, revealed, handleMark])

  const pct = scopeCards.length ? Math.round((masteredCount / scopeCards.length) * 100) : 0

  return (
    <div className="animate-fade-up mx-auto w-full max-w-4xl space-y-6">
      {/* Controls */}
      <div className="space-y-3 rounded-2xl border border-[#d4b06a]/18 bg-[#0d1527]/72 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {SCOPE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setScope(opt.id)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs transition-all ${
                  scope === opt.id
                    ? 'border-[#d4b06a]/70 bg-[#d4b06a]/15 text-[#f4dfb4]'
                    : 'border-white/10 text-[#9aa4b8] hover:border-[#d4b06a]/35 hover:text-[#e5dbc6]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={orientationMode}
              onChange={(e) => setOrientationMode(e.target.value as OrientationMode)}
              aria-label="正逆位模式"
              className="cursor-pointer rounded-full border border-white/12 bg-[#070c17] px-3 py-1 text-xs text-[#e5dbc6] focus:border-[#d4b06a]/55 focus:outline-none"
            >
              <option value="random">随机正逆位</option>
              <option value="upright">仅正位</option>
              <option value="reversed">仅逆位</option>
            </select>

            <button
              type="button"
              onClick={() => setOnlyUnmastered((v) => !v)}
              className={`cursor-pointer rounded-full border px-3 py-1 transition-all ${
                onlyUnmastered
                  ? 'border-[#c97e6f]/55 bg-[#c97e6f]/15 text-[#f2bfb5]'
                  : 'border-white/12 text-[#9aa4b8] hover:text-[#e5dbc6]'
              }`}
            >
              仅练未掌握
            </button>

            <button
              type="button"
              onClick={buildQueue}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/12 px-3 py-1 text-[#9aa4b8] transition-colors hover:border-[#d4b06a]/45 hover:text-[#f0d8a8]"
            >
              <Shuffle className="h-3 w-3" />
              重排
            </button>
          </div>
        </div>

        {/* Mastery progress bar */}
        <div className="flex items-center gap-3 pt-1">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#d4b06a]/70 to-[#f0d8a8] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="shrink-0 text-[11px] text-[#9aa4b0]">
            已掌握 <span className="text-[#f0d8a8]">{masteredCount}</span> / {scopeCards.length}
            {reviewCount > 0 && (
              <span className="ml-2 text-[#efb2a6]">待复习 {reviewCount}</span>
            )}
          </div>
          {(masteredCount > 0 || reviewCount > 0) && (
            <button
              type="button"
              onClick={onResetMastery}
              className="cursor-pointer text-[11px] text-[#6f7a90] underline-offset-2 hover:text-[#e5dbc6] hover:underline"
            >
              重置进度
            </button>
          )}
        </div>
      </div>

      {/* Flashcard Arena */}
      {queue.length === 0 || !currentCard ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-[#d4b06a]/18 bg-[#0d1527]/55 py-16 text-center">
          <CheckCircle2 className="h-8 w-8 text-[#d4b06a]" />
          <div className="space-y-1">
            <p className="font-serif-sc text-lg text-[#f4e8ce]">
              {onlyUnmastered && pool.length === 0
                ? '这一组的牌已经全部掌握啦'
                : '本轮闪卡练习已完成'}
            </p>
            <p className="text-xs text-[#8f9ab0]">
              你可以切换牌组、关闭「仅练未掌握」，或重新洗牌再来一轮。
            </p>
          </div>
          <div className="flex gap-2.5">
            {onlyUnmastered && pool.length === 0 && (
              <button
                type="button"
                onClick={() => setOnlyUnmastered(false)}
                className="cursor-pointer rounded-full border border-white/15 px-4 py-2 text-xs text-[#d5cbb6] hover:border-[#d4b06a]/45"
              >
                练习全部卡片
              </button>
            )}
            <button
              type="button"
              onClick={buildQueue}
              className="cursor-pointer rounded-full border border-[#d4b06a]/70 bg-[#d4b06a]/18 px-5 py-2 text-xs text-[#f7e5be] hover:bg-[#d4b06a]/28"
            >
              再来一轮
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-6 rounded-2xl border border-[#d4b06a]/18 bg-[#0a1122]/65 p-5 sm:p-7 md:flex-row md:items-start md:gap-8">
          {/* Left: Card to guess */}
          <div className="mx-auto flex shrink-0 flex-col items-center gap-3 md:mx-0">
            <div className="text-[11px] tracking-[0.14em] text-[#8f9ab0]">
              第 {cursor + 1} / {queue.length} 张 ·{' '}
              <span className={currentItem.isReversed ? 'text-[#efb2a6]' : 'text-[#e5ca8f]'}>
                {currentItem.isReversed ? '逆位' : '正位'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setRevealed((v) => !v)}
              className="h-[320px] w-[188px] cursor-pointer focus:outline-none"
              title="点击查看/隐藏答案"
            >
              <TarotCardFace
                card={currentCard}
                isReversed={currentItem.isReversed}
                className="h-full w-full"
              />
            </button>
            <div className="text-[10px] text-[#6f7a90]">
              快捷键：空格翻看 · 1 待复习 · 2 已掌握
            </div>
          </div>

          {/* Right: Question prompt or Answer */}
          <div className="flex min-h-[280px] min-w-0 flex-1 flex-col justify-between gap-5">
            {!revealed ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-5 rounded-xl border border-dashed border-[#d4b06a]/22 bg-[#0d1527]/50 p-6 text-center">
                <div className="space-y-1.5">
                  <div className="font-serif-sc text-xl text-[#f4ebd8]">
                    {currentCard.name}
                    <span className="ml-2 text-xs font-normal text-[#8f9ab0]">
                      {currentCard.enName}
                    </span>
                  </div>
                  <p className="text-xs text-[#8f9ab0]">
                    先在心里想一想：它处于「
                    {currentItem.isReversed ? '逆位' : '正位'}
                    」时，核心关键词、感情与工作上的提示分别是什么？
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#d4b06a]/70 bg-[#d4b06a]/18 px-6 py-2.5 text-xs tracking-wider text-[#f8e7c2] transition-all hover:bg-[#d4b06a]/28"
                >
                  <Eye className="h-3.5 w-3.5" />
                  翻看参考答案
                </button>
              </div>
            ) : (
              (() => {
                const reading = currentItem.isReversed
                  ? currentCard.reversed
                  : currentCard.upright
                return (
                  <div className="animate-fade-up space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] tracking-[0.14em] text-[#d4b06a]">
                          {SUIT_LABELS[currentCard.suit]}
                          {currentCard.astrology ? ` · ${currentCard.astrology}` : ''}
                        </span>
                        <h3 className="font-serif-sc mt-0.5 text-xl text-[#f5ecd9]">
                          {currentCard.name}
                          <span
                            className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-normal ${
                              currentItem.isReversed
                                ? 'border border-[#c97e6f]/40 bg-[#c97e6f]/15 text-[#efb2a6]'
                                : 'border border-[#d4b06a]/40 bg-[#d4b06a]/12 text-[#eed49f]'
                            }`}
                          >
                            {currentItem.isReversed ? '逆位' : '正位'}
                          </span>
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => setRevealed(false)}
                        className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-[#8f9ab0] hover:text-[#f0d8a8]"
                      >
                        <RotateCw className="h-3 w-3" />
                        遮住
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {reading.keywords.map((kw) => (
                        <span
                          key={kw}
                          className={`rounded-full border px-2.5 py-0.5 text-xs ${
                            currentItem.isReversed
                              ? 'border-[#c97e6f]/30 bg-[#c97e6f]/[0.08] text-[#f0beb4]'
                              : 'border-[#d4b06a]/28 bg-[#d4b06a]/[0.08] text-[#ead5aa]'
                          }`}
                        >
                          {kw}
                        </span>
                      ))}
                    </div>

                    <p className="text-sm leading-relaxed text-[#e8dfcc]">{reading.summary}</p>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div className="rounded-xl border border-white/[0.06] bg-[#080d1a]/60 p-3 text-xs leading-relaxed text-[#c6cedc]">
                        <span className="text-[#e0b8ab]">感情：</span>
                        {reading.love}
                      </div>
                      <div className="rounded-xl border border-white/[0.06] bg-[#080d1a]/60 p-3 text-xs leading-relaxed text-[#c6cedc]">
                        <span className="text-[#c5d3ea]">事业：</span>
                        {reading.career}
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-[#9aa5bb]">
                      <span className="text-[#c5b694]">画面意象：</span>
                      {currentCard.symbolism}
                    </p>
                  </div>
                )
              })()
            )}

            {/* Grading buttons */}
            {revealed && (
              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/[0.06] pt-4">
                <button
                  type="button"
                  onClick={() => handleMark('review')}
                  className="cursor-pointer rounded-full border border-[#c97e6f]/45 bg-[#c97e6f]/12 px-5 py-2 text-xs text-[#f2bfb5] transition-colors hover:bg-[#c97e6f]/22"
                >
                  再复习（1）
                </button>
                <button
                  type="button"
                  onClick={() => handleMark('mastered')}
                  className="cursor-pointer rounded-full border border-[#d4b06a]/70 bg-[#d4b06a]/20 px-5 py-2 text-xs font-medium text-[#f8e7c2] transition-colors hover:bg-[#d4b06a]/30"
                >
                  已掌握（2）
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
