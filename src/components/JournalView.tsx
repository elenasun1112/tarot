import { BookOpen, Check, Copy, Search, Trash2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { TAROT_CARDS } from '../data/cards'
import { SPREADS } from '../data/spreads'
import type { DrawnCard, JournalEntry } from '../types/tarot'
import { buildReadingPrompt } from '../utils/prompt'
import { formatJournalDate } from '../utils/storage'
import { TarotCardFace } from './TarotCardFace'

interface JournalViewProps {
  entries: JournalEntry[]
  onUpdateEntry: (id: string, patch: Partial<Pick<JournalEntry, 'note' | 'reflection'>>) => void
  onDeleteEntry: (id: string) => void
  onGoDraw: () => void
}

type SourceFilter = 'all' | 'draw' | 'practice'

export function JournalView({
  entries,
  onUpdateEntry,
  onDeleteEntry,
  onGoDraw,
}: JournalViewProps) {
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return entries.filter((entry) => {
      if (sourceFilter !== 'all' && entry.source !== sourceFilter) return false
      if (!q) return true
      const cardNames = entry.cards
        .map((c) => TAROT_CARDS.find((t) => t.id === c.cardId)?.name ?? '')
        .join(' ')
      return [entry.question, entry.spreadName, entry.note, entry.reflection, cardNames]
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
  }, [entries, sourceFilter, query])

  const selectedEntry =
    filtered.find((e) => e.id === selectedId) ?? filtered[0] ?? null

  const handleCopyPrompt = async (entry: JournalEntry) => {
    const spread = SPREADS.find((s) => s.id === entry.spreadId) ?? SPREADS[0]
    const drawnCards: DrawnCard[] = entry.cards
      .map((c, idx) => {
        const card = TAROT_CARDS.find((t) => t.id === c.cardId)
        if (!card) return null
        return {
          card,
          positionIndex: idx,
          positionName: c.positionName,
          positionMeaning: c.positionMeaning,
          isReversed: c.isReversed,
          isRevealed: true,
        }
      })
      .filter((x): x is DrawnCard => x !== null)

    const prompt = buildReadingPrompt({
      question: entry.question,
      spread,
      presetLabel: entry.presetLabel,
      allowReversed: entry.allowReversed,
      deckScopeLabel:
        entry.deckScope === 'major' ? '仅大阿尔卡那（22张）' : '完整 78 张韦特塔罗',
      drawnCards,
    })
    try {
      await navigator.clipboard.writeText(prompt)
      setCopiedId(entry.id)
      window.setTimeout(() => setCopiedId(null), 2400)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = prompt
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopiedId(entry.id)
      window.setTimeout(() => setCopiedId(null), 2400)
    }
  }

  if (entries.length === 0) {
    return (
      <div className="animate-fade-up mx-auto flex max-w-2xl flex-col items-center gap-4 rounded-2xl border border-dashed border-[#d4b06a]/22 bg-[#0d1527]/45 px-6 py-16 text-center">
        <BookOpen className="h-8 w-8 text-[#d4b06a]/70" />
        <div className="space-y-1.5">
          <h3 className="font-serif-sc text-lg text-[#f0d8a8]">还没有抽牌记录</h3>
          <p className="text-xs leading-relaxed text-[#8f9ab0]">
            每次在「抽牌」页翻完所有牌，或在「模拟解牌」中点击保存，都会自动记录在你的浏览器本地，方便日后复盘验证。
          </p>
        </div>
        <button
          type="button"
          onClick={onGoDraw}
          className="mt-1 cursor-pointer rounded-full border border-[#d4b06a]/65 bg-[#d4b06a]/15 px-6 py-2 text-xs text-[#f7e5be] transition-colors hover:bg-[#d4b06a]/25"
        >
          去抽第一组牌
        </button>
      </div>
    )
  }

  return (
    <div className="animate-fade-up mx-auto w-full max-w-[1320px] space-y-5">
      {/* Filter & search bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#d4b06a]/18 bg-[#0d1527]/72 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: '全部记录', count: entries.length },
              {
                id: 'draw',
                label: '抽牌占卜',
                count: entries.filter((e) => e.source === 'draw').length,
              },
              {
                id: 'practice',
                label: '模拟练习',
                count: entries.filter((e) => e.source === 'practice').length,
              },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSourceFilter(opt.id)}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs transition-all ${
                sourceFilter === opt.id
                  ? 'border-[#d4b06a]/70 bg-[#d4b06a]/16 text-[#f4dfb4]'
                  : 'border-white/10 text-[#9aa4b8] hover:border-[#d4b06a]/35 hover:text-[#e5dbc6]'
              }`}
            >
              {opt.label}
              <span className="ml-1 text-[10px] opacity-65">{opt.count}</span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7c879f]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索问题、牌名或笔记…"
            className="w-full rounded-full border border-white/12 bg-[#070c17]/80 py-1.5 pl-9 pr-8 text-xs text-[#f3ead6] placeholder:text-[#68738a] focus:border-[#d4b06a]/60 focus:outline-none"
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

      {/* Side-by-side: Left = Entry list, Right = Detail & reflection editor */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* Entry list */}
        <aside className="w-full shrink-0 space-y-2.5 lg:w-[340px]">
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 py-10 text-center text-xs text-[#8f9ab0]">
              没有匹配的日记记录
            </div>
          ) : (
            filtered.map((entry) => {
              const active = selectedEntry?.id === entry.id
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setSelectedId(entry.id)}
                  className={`w-full cursor-pointer rounded-xl border p-3.5 text-left transition-all ${
                    active
                      ? 'border-[#d4b06a]/65 bg-[#15203b]/90 shadow-[0_0_20px_rgba(212,176,106,0.1)]'
                      : 'border-white/[0.07] bg-[#0d1527]/55 hover:border-[#d4b06a]/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] text-[#8f9ab0]">
                    <span>{formatJournalDate(entry.createdAt)}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 ${
                        entry.source === 'practice'
                          ? 'bg-[#8fa6c9]/15 text-[#c2d4ef]'
                          : 'bg-[#d4b06a]/15 text-[#edd49f]'
                      }`}
                    >
                      {entry.source === 'practice' ? '练习' : '抽牌'}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-sm text-[#f0e7d5]">
                    {entry.question.trim() || '当下的能量与指引'}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] text-[#9aa4b8]">
                    <span className="text-[#c9b385]">{entry.spreadName}</span>
                    <span>·</span>
                    <span className="truncate">
                      {entry.cards
                        .map((c) => {
                          const card = TAROT_CARDS.find((t) => t.id === c.cardId)
                          return card ? `${card.name}${c.isReversed ? '(逆)' : ''}` : ''
                        })
                        .filter(Boolean)
                        .join('、')}
                    </span>
                  </div>
                </button>
              )
            })
          )}
        </aside>

        {/* Detail editor */}
        {selectedEntry && (
          <section className="min-w-0 flex-1 space-y-5 rounded-2xl border border-[#d4b06a]/18 bg-[#0d1527]/75 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.06] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#d4b06a]">
                  <span>{formatJournalDate(selectedEntry.createdAt)}</span>
                  <span>·</span>
                  <span>
                    {selectedEntry.spreadName}
                    {selectedEntry.presetLabel ? `（${selectedEntry.presetLabel}）` : ''}
                  </span>
                </div>
                <h3 className="font-serif-sc mt-1 text-lg text-[#f5ecd9] sm:text-xl">
                  {selectedEntry.question.trim() || '当下的能量与指引'}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyPrompt(selectedEntry)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#d4b06a]/45 bg-[#d4b06a]/10 px-3.5 py-1.5 text-xs text-[#f0d8a8] transition-colors hover:bg-[#d4b06a]/20"
                >
                  {copiedId === selectedEntry.id ? (
                    <>
                      <Check className="h-3 w-3" />
                      已复制
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      复制 Prompt
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onDeleteEntry(selectedEntry.id)
                    if (selectedId === selectedEntry.id) setSelectedId(null)
                  }}
                  aria-label="删除记录"
                  className="cursor-pointer rounded-full border border-white/12 p-1.5 text-[#8f9ab0] transition-colors hover:border-[#c97e6f]/55 hover:text-[#efb2a6]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Cards row */}
            <div className="flex flex-wrap items-start gap-4">
              {selectedEntry.cards.map((snap, idx) => {
                const card = TAROT_CARDS.find((c) => c.id === snap.cardId)
                if (!card) return null
                const reading = snap.isReversed ? card.reversed : card.upright
                return (
                  <div
                    key={`${snap.cardId}-${idx}`}
                    className="flex w-[112px] flex-col items-center gap-1.5 text-center"
                  >
                    <div className="h-[164px] w-[96px]">
                      <TarotCardFace
                        card={card}
                        isReversed={snap.isReversed}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="text-[10px] text-[#d4b06a]">{snap.positionName}</div>
                    <div className="text-xs text-[#f0e7d5]">
                      {card.name}
                      <span
                        className={`ml-1 rounded px-1 py-0.5 text-[9px] leading-none ${
                          snap.isReversed
                            ? 'bg-[#c97e6f]/20 text-[#efb2a6]'
                            : 'bg-[#d4b06a]/15 text-[#eed49f]'
                        }`}
                      >
                        {snap.isReversed ? '逆' : '正'}
                      </span>
                    </div>
                    <div className="text-[10px] leading-snug text-[#8f9ab0]">
                      {reading.keywords.join(' / ')}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Editable notes & follow-up reflection */}
            <div className="grid grid-cols-1 gap-4 border-t border-white/[0.06] pt-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#e0c790]">
                  当时解读 / 直觉笔记
                </label>
                <textarea
                  rows={4}
                  value={selectedEntry.note}
                  onChange={(e) => onUpdateEntry(selectedEntry.id, { note: e.target.value })}
                  placeholder="记下你当时的感受、直觉或自己的解读…"
                  className="w-full resize-y rounded-xl border border-white/10 bg-[#070c17]/75 px-3.5 py-2.5 text-xs leading-relaxed text-[#f0e7d5] placeholder:text-[#68738a] focus:border-[#d4b06a]/55 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#c5d3ea]">
                  事后验证 / 复盘感悟
                </label>
                <textarea
                  rows={4}
                  value={selectedEntry.reflection}
                  onChange={(e) =>
                    onUpdateEntry(selectedEntry.id, { reflection: e.target.value })
                  }
                  placeholder="过一段时间回来填：事情后来怎么发展了？哪些牌应验或给了新启发？"
                  className="w-full resize-y rounded-xl border border-white/10 bg-[#070c17]/75 px-3.5 py-2.5 text-xs leading-relaxed text-[#f0e7d5] placeholder:text-[#68738a] focus:border-[#d4b06a]/55 focus:outline-none"
                />
              </div>
            </div>

            <p className="text-[11px] text-[#6f7a90]">
              所有笔记自动保存在当前浏览器本地（localStorage），不会上传到任何服务器。
            </p>
          </section>
        )}
      </div>
    </div>
  )
}
