import { BookmarkCheck, BookmarkPlus, Eye, EyeOff, RefreshCw } from 'lucide-react'
import { useCallback, useState } from 'react'
import { TAROT_CARDS } from '../data/cards'
import { QUESTION_CATEGORIES, SPREADS, getSpreadPositions } from '../data/spreads'
import type {
  DeckScope,
  DrawnCard,
  JournalEntry,
  SpreadDefinition,
  SpreadId,
} from '../types/tarot'
import { randomBoolean, shuffleDeck } from '../utils/shuffle'
import { createEntryId } from '../utils/storage'
import { TarotCardFace } from './TarotCardFace'

interface MockReadingPracticeProps {
  onSavePractice: (entry: JournalEntry) => void
}

interface PracticeCase {
  categoryLabel: string
  question: string
  spread: SpreadDefinition
  presetLabel?: string
  deckScope: DeckScope
  cards: DrawnCard[]
}

function generateCase(
  spreadChoice: 'auto' | SpreadId,
  deckScope: DeckScope,
  allowReversed: boolean,
): PracticeCase {
  const cat = QUESTION_CATEGORIES[Math.floor(Math.random() * QUESTION_CATEGORIES.length)]
  const question = cat.templates[Math.floor(Math.random() * cat.templates.length)]
  const targetSpreadId = spreadChoice === 'auto' ? cat.recommendedSpread : spreadChoice
  const spread = SPREADS.find((s) => s.id === targetSpreadId) ?? SPREADS[1]
  const presetId =
    spreadChoice === 'auto' ? cat.recommendedPresetId : spread.presets?.[0]?.id
  const { positions, presetLabel } = getSpreadPositions(spread, presetId)

  const pool =
    deckScope === 'major'
      ? TAROT_CARDS.filter((c) => c.arcana === 'major')
      : TAROT_CARDS
  const picked = shuffleDeck(pool).slice(0, positions.length)

  const cards: DrawnCard[] = picked.map((card, idx) => ({
    card,
    positionIndex: idx,
    positionName: positions[idx].name,
    positionMeaning: positions[idx].meaning,
    isReversed: allowReversed ? randomBoolean() : false,
    isRevealed: true,
  }))

  return {
    categoryLabel: cat.label,
    question,
    spread,
    presetLabel,
    deckScope,
    cards,
  }
}

export function MockReadingPractice({ onSavePractice }: MockReadingPracticeProps) {
  const [spreadChoice, setSpreadChoice] = useState<'auto' | SpreadId>('auto')
  const [deckScope, setDeckScope] = useState<DeckScope>('all')
  const [allowReversed, setAllowReversed] = useState(true)

  const [practice, setPractice] = useState<PracticeCase>(() =>
    generateCase('auto', 'all', true),
  )
  const [userNote, setUserNote] = useState('')
  const [showRefs, setShowRefs] = useState(false)
  const [savedId, setSavedId] = useState<string | null>(null)

  const nextCase = useCallback(
    (
      nextSpread: 'auto' | SpreadId = spreadChoice,
      nextScope: DeckScope = deckScope,
      nextReversed: boolean = allowReversed,
    ) => {
      setPractice(generateCase(nextSpread, nextScope, nextReversed))
      setUserNote('')
      setShowRefs(false)
      setSavedId(null)
    },
    [spreadChoice, deckScope, allowReversed],
  )

  const handleSave = () => {
    if (savedId) return
    const entry: JournalEntry = {
      id: createEntryId(),
      createdAt: new Date().toISOString(),
      source: 'practice',
      question: practice.question,
      spreadId: practice.spread.id,
      spreadName: practice.spread.name,
      presetLabel: practice.presetLabel,
      deckScope: practice.deckScope,
      allowReversed,
      cards: practice.cards.map((c) => ({
        cardId: c.card.id,
        positionName: c.positionName,
        positionMeaning: c.positionMeaning,
        isReversed: c.isReversed,
      })),
      note: userNote.trim(),
      reflection: '',
    }
    onSavePractice(entry)
    setSavedId(entry.id)
  }

  return (
    <div className="animate-fade-up mx-auto w-full max-w-[1320px] space-y-6">
      {/* Controls bar */}
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d4b06a]/18 bg-[#0d1527]/72 px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#8f9ab0]">模拟牌阵：</span>
          <select
            value={spreadChoice}
            onChange={(e) => {
              const val = e.target.value as 'auto' | SpreadId
              setSpreadChoice(val)
              nextCase(val, deckScope, allowReversed)
            }}
            aria-label="选择模拟牌阵"
            className="cursor-pointer rounded-full border border-white/12 bg-[#070c17] px-3 py-1 text-xs text-[#e5dbc6] focus:border-[#d4b06a]/55 focus:outline-none"
          >
            <option value="auto">按问题自动匹配</option>
            {SPREADS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}（{s.cardCount} 张）
              </option>
            ))}
          </select>

          <select
            value={deckScope}
            onChange={(e) => {
              const val = e.target.value as DeckScope
              setDeckScope(val)
              nextCase(spreadChoice, val, allowReversed)
            }}
            aria-label="选择牌组范围"
            className="cursor-pointer rounded-full border border-white/12 bg-[#070c17] px-3 py-1 text-xs text-[#e5dbc6] focus:border-[#d4b06a]/55 focus:outline-none"
          >
            <option value="all">完整 78 张</option>
            <option value="major">仅大牌 22 张</option>
          </select>

          <button
            type="button"
            onClick={() => {
              const val = !allowReversed
              setAllowReversed(val)
              nextCase(spreadChoice, deckScope, val)
            }}
            className={`cursor-pointer rounded-full border px-3 py-1 transition-all ${
              allowReversed
                ? 'border-[#d4b06a]/45 bg-[#d4b06a]/12 text-[#f0d8a8]'
                : 'border-white/12 text-[#8f9ab0]'
            }`}
          >
            {allowReversed ? '含正逆位' : '仅正位'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => nextCase()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#d4b06a]/60 bg-[#d4b06a]/14 px-4 py-1.5 text-xs text-[#f5e3be] transition-colors hover:bg-[#d4b06a]/24"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          换一题模拟
        </button>
      </div>

      {/* Question banner */}
      <div className="mx-auto max-w-5xl text-center">
        <div className="text-[11px] tracking-[0.16em] text-[#d4b06a]/85">
          {practice.categoryLabel} · {practice.spread.name}
          {practice.presetLabel ? `（${practice.presetLabel}）` : ''}
        </div>
        <h3 className="font-serif-sc mt-1 text-lg text-[#f5ecd9] sm:text-xl">
          “{practice.question}”
        </h3>
      </div>

      {/* Side-by-side layout */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
        {/* LEFT: Drawn practice cards */}
        <aside className="w-full shrink-0 rounded-2xl border border-[#d4b06a]/15 bg-[#0a1122]/65 px-4 py-6 sm:px-6 lg:sticky lg:top-6 lg:w-[430px] xl:w-[470px]">
          <div className="flex flex-wrap items-start justify-center gap-4">
            {practice.cards.map((item) => (
              <div key={item.positionIndex} className="flex flex-col items-center gap-2">
                <div
                  className={
                    practice.cards.length === 1
                      ? 'h-[310px] w-[182px]'
                      : practice.cards.length === 3
                        ? 'h-[190px] w-[112px]'
                        : 'h-[154px] w-[90px]'
                  }
                >
                  <TarotCardFace
                    card={item.card}
                    isReversed={item.isReversed}
                    className="h-full w-full"
                  />
                </div>
                <div className="max-w-[116px] text-center">
                  <div className="font-serif-sc text-[11px] text-[#d4b06a]">
                    {item.positionName}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#efe7d6]">
                    {item.card.name}
                    <span
                      className={`ml-1 rounded px-1 py-0.5 text-[9px] leading-none ${
                        item.isReversed
                          ? 'bg-[#c97e6f]/20 text-[#efb2a6]'
                          : 'bg-[#d4b06a]/15 text-[#eed49f]'
                      }`}
                    >
                      {item.isReversed ? '逆' : '正'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-1.5 border-t border-white/[0.06] pt-3.5 text-[11px] text-[#8f9ab0]">
            {practice.cards.map((item) => (
              <div key={item.positionIndex} className="flex gap-2">
                <span className="shrink-0 text-[#c9b385]">
                  {item.positionIndex + 1}. {item.positionName}：
                </span>
                <span>{item.positionMeaning}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* RIGHT: User draft reading + toggleable reference */}
        <section className="min-w-0 flex-1 space-y-5">
          <div className="rounded-2xl border border-[#d4b06a]/18 bg-[#0d1527]/75 p-5 sm:p-6">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="practice-note"
                className="font-serif-sc text-base tracking-[0.1em] text-[#f0d8a8]"
              >
                先试着写下你的解读
              </label>
              <span className="text-[11px] text-[#8f9ab0]">
                结合画面第一直觉、元素与牌位关系去串联
              </span>
            </div>

            <textarea
              id="practice-note"
              rows={6}
              value={userNote}
              onChange={(e) => setUserNote(e.target.value)}
              placeholder="比如：第一张牌给我……的感觉；几张牌连起来看，核心转折在于……；如果给提问者一条建议，我会说……"
              className="w-full resize-y rounded-xl border border-[#d4b06a]/20 bg-[#070c17]/80 px-4 py-3 text-sm leading-relaxed text-[#f3ead6] placeholder:text-[#68738a] focus:border-[#d4b06a]/60 focus:outline-none"
            />

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowRefs((v) => !v)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#d4b06a]/60 bg-[#d4b06a]/15 px-5 py-2 text-xs text-[#f6e4bf] transition-colors hover:bg-[#d4b06a]/25"
              >
                {showRefs ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    收起参考解读
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    查看参考解读对照
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={Boolean(savedId)}
                onClick={handleSave}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-4 py-2 text-xs text-[#dcd2bc] transition-colors hover:border-[#d4b06a]/45 hover:text-[#f5e7c6] disabled:cursor-default disabled:border-[#d4b06a]/40 disabled:text-[#e5ca8f]"
              >
                {savedId ? (
                  <>
                    <BookmarkCheck className="h-3.5 w-3.5" />
                    已存入抽牌日记
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    保存本次练习到日记
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Toggleable Reference Readings */}
          {showRefs && (
            <div className="animate-fade-up space-y-3">
              <div className="px-1 text-xs text-[#8f9ab0]">参考解读对照（无标准答案，重点看思路差异）</div>
              {practice.cards.map((item) => {
                const reading = item.isReversed ? item.card.reversed : item.card.upright
                return (
                  <article
                    key={item.positionIndex}
                    className="space-y-2.5 rounded-2xl border border-[#d4b06a]/16 bg-[#0d1527]/68 p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-serif-sc text-base text-[#f5ecd9]">
                        <span className="mr-2 text-xs text-[#d4b06a]">
                          {item.positionIndex + 1}. {item.positionName}
                        </span>
                        {item.card.name}
                        <span
                          className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-normal ${
                            item.isReversed
                              ? 'border border-[#c97e6f]/40 bg-[#c97e6f]/15 text-[#efb2a6]'
                              : 'border border-[#d4b06a]/40 bg-[#d4b06a]/12 text-[#eed49f]'
                          }`}
                        >
                          {item.isReversed ? '逆位' : '正位'}
                        </span>
                      </h4>
                      <span className="text-[11px] text-[#8f9ab0]">
                        {reading.keywords.join(' / ')}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#e5dcc8]">{reading.summary}</p>
                    <div className="grid grid-cols-1 gap-2 text-xs leading-relaxed text-[#c2cbd9] sm:grid-cols-2">
                      <div className="rounded-lg bg-[#080d1a]/55 px-3 py-2">
                        <span className="text-[#e0b8ab]">感情：</span>
                        {reading.love}
                      </div>
                      <div className="rounded-lg bg-[#080d1a]/55 px-3 py-2">
                        <span className="text-[#c5d3ea]">事业：</span>
                        {reading.career}
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-[#99a5bb]">
                      <span className="text-[#c5b694]">画面意象：</span>
                      {item.card.symbolism}
                    </p>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
