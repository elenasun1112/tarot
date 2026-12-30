import { BookOpen, Compass, Layers, Sparkles } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { TAROT_CARDS } from './data/cards'
import { QUESTION_CATEGORIES, SPREADS, getSpreadPositions } from './data/spreads'
import { DrawStage } from './components/DrawStage'
import { JournalView } from './components/JournalView'
import { LibraryView } from './components/LibraryView'
import { PracticeView } from './components/PracticeView'
import { ReadingStage } from './components/ReadingStage'
import { SetupStage } from './components/SetupStage'
import type {
  DeckScope,
  DrawnCard,
  JournalEntry,
  MasteryStatus,
  NavTab,
  QuestionCategoryId,
  SpreadId,
  TarotCard,
} from './types/tarot'
import { randomBoolean, shuffleDeck } from './utils/shuffle'
import {
  createEntryId,
  loadJournal,
  loadMastery,
  saveJournal,
  saveMastery,
} from './utils/storage'

type Stage = 'setup' | 'draw' | 'reading'

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('draw')
  const [stage, setStage] = useState<Stage>('setup')
  const [question, setQuestion] = useState('')
  const [activeCategory, setActiveCategory] = useState<QuestionCategoryId>('love')
  const [selectedSpreadId, setSelectedSpreadId] = useState<SpreadId>('three')
  const [selectedPresetId, setSelectedPresetId] = useState<string>('situation')
  const [deckScope, setDeckScope] = useState<DeckScope>('all')
  const [allowReversed, setAllowReversed] = useState(true)

  const [deck, setDeck] = useState<TarotCard[]>([])
  const [pickedIndices, setPickedIndices] = useState<number[]>([])
  const [drawnCards, setDrawnCards] = useState<DrawnCard[]>([])
  const [currentReadingSaved, setCurrentReadingSaved] = useState(false)
  const autoAdvanceTimer = useRef<number | null>(null)
  const readingSessionIdRef = useRef<string | null>(null)
  const savedSessionIdRef = useRef<string | null>(null)

  const [mastery, setMastery] = useState<Record<string, MasteryStatus>>(() => loadMastery())
  const [journal, setJournal] = useState<JournalEntry[]>(() => loadJournal())

  const currentSpread = useMemo(
    () => SPREADS.find((s) => s.id === selectedSpreadId) ?? SPREADS[0],
    [selectedSpreadId],
  )

  const { positions, presetLabel } = useMemo(
    () => getSpreadPositions(currentSpread, selectedPresetId),
    [currentSpread, selectedPresetId],
  )

  const clearTimer = () => {
    if (autoAdvanceTimer.current !== null) {
      window.clearTimeout(autoAdvanceTimer.current)
      autoAdvanceTimer.current = null
    }
  }

  useEffect(() => () => clearTimer(), [])

  const handleMarkMastery = useCallback((cardId: string, status: MasteryStatus) => {
    setMastery((prev) => {
      const next = { ...prev, [cardId]: status }
      saveMastery(next)
      return next
    })
  }, [])

  const handleResetMastery = useCallback(() => {
    setMastery({})
    saveMastery({})
  }, [])

  const addJournalEntry = useCallback((entry: JournalEntry) => {
    setJournal((prev) => {
      const next = [entry, ...prev]
      saveJournal(next)
      return next
    })
  }, [])

  const handleUpdateJournalEntry = useCallback(
    (id: string, patch: Partial<Pick<JournalEntry, 'note' | 'reflection'>>) => {
      setJournal((prev) => {
        const next = prev.map((e) => (e.id === id ? { ...e, ...patch } : e))
        saveJournal(next)
        return next
      })
    },
    [],
  )

  const handleDeleteJournalEntry = useCallback((id: string) => {
    setJournal((prev) => {
      const next = prev.filter((e) => e.id !== id)
      saveJournal(next)
      return next
    })
  }, [])

  // Auto-save a real draw reading once all cards have been revealed
  useEffect(() => {
    if (
      stage !== 'reading' ||
      drawnCards.length === 0 ||
      !drawnCards.every((c) => c.isRevealed)
    ) {
      return
    }
    const sessionId = readingSessionIdRef.current
    if (!sessionId || savedSessionIdRef.current === sessionId) return
    savedSessionIdRef.current = sessionId
    setCurrentReadingSaved(true)

    addJournalEntry({
      id: sessionId,
      createdAt: new Date().toISOString(),
      source: 'draw',
      question: question.trim(),
      spreadId: currentSpread.id,
      spreadName: currentSpread.name,
      presetLabel,
      deckScope,
      allowReversed,
      cards: drawnCards.map((c) => ({
        cardId: c.card.id,
        positionName: c.positionName,
        positionMeaning: c.positionMeaning,
        isReversed: c.isReversed,
      })),
      note: '',
      reflection: '',
    })
  }, [
    addJournalEntry,
    allowReversed,
    currentSpread.id,
    currentSpread.name,
    deckScope,
    drawnCards,
    presetLabel,
    question,
    stage,
  ])

  const initFreshDeck = useCallback(() => {
    clearTimer()
    const source =
      deckScope === 'major'
        ? TAROT_CARDS.filter((c) => c.arcana === 'major')
        : TAROT_CARDS
    setDeck(shuffleDeck(source))
    setPickedIndices([])
    setDrawnCards([])
    setCurrentReadingSaved(false)
    readingSessionIdRef.current = createEntryId()
    savedSessionIdRef.current = null
    setStage('draw')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [deckScope])

  const finalizeDraw = useCallback(
    (indices: number[], currentDeck: TarotCard[]) => {
      const results: DrawnCard[] = indices.map((deckIdx, posIdx) => ({
        card: currentDeck[deckIdx],
        positionIndex: posIdx,
        positionName: positions[posIdx].name,
        positionMeaning: positions[posIdx].meaning,
        isReversed: allowReversed ? randomBoolean() : false,
        isRevealed: false,
      }))
      setDrawnCards(results)
      clearTimer()
      autoAdvanceTimer.current = window.setTimeout(() => {
        setStage('reading')
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }, 420)
    },
    [allowReversed, positions],
  )

  const handlePickCard = useCallback(
    (deckIdx: number) => {
      if (pickedIndices.includes(deckIdx) || pickedIndices.length >= positions.length) {
        return
      }
      const next = [...pickedIndices, deckIdx]
      setPickedIndices(next)
      if (next.length === positions.length) {
        finalizeDraw(next, deck)
      }
    },
    [deck, finalizeDraw, pickedIndices, positions.length],
  )

  const handleQuickDraw = useCallback(() => {
    if (pickedIndices.length >= positions.length) return
    const remaining = deck
      .map((_, idx) => idx)
      .filter((idx) => !pickedIndices.includes(idx))
    const needed = positions.length - pickedIndices.length
    const randomExtra = shuffleDeck(remaining).slice(0, needed)
    const next = [...pickedIndices, ...randomExtra]
    setPickedIndices(next)
    finalizeDraw(next, deck)
  }, [deck, finalizeDraw, pickedIndices, positions.length])

  const handleRevealCard = useCallback((positionIndex: number) => {
    setDrawnCards((prev) =>
      prev.map((item) =>
        item.positionIndex === positionIndex ? { ...item, isRevealed: true } : item,
      ),
    )
  }, [])

  const handleRevealAll = useCallback(() => {
    setDrawnCards((prev) => prev.map((item) => ({ ...item, isRevealed: true })))
  }, [])

  const handleSelectCategory = useCallback(
    (catId: QuestionCategoryId) => {
      setActiveCategory(catId)
      const found = QUESTION_CATEGORIES.find((c) => c.id === catId)
      if (found && !question.trim()) {
        setSelectedSpreadId(found.recommendedSpread)
        if (found.recommendedPresetId) {
          setSelectedPresetId(found.recommendedPresetId)
        }
      }
    },
    [question],
  )

  const mainMaxWidth =
    activeTab === 'draw' && (stage === 'draw' || stage === 'reading')
      ? 'max-w-[1360px]'
      : activeTab === 'journal' || activeTab === 'library' || activeTab === 'practice'
        ? 'max-w-[1360px]'
        : 'max-w-5xl'

  const navItems: { id: NavTab; label: string; icon: typeof Sparkles; badge?: number }[] = [
    { id: 'draw', label: '抽牌', icon: Sparkles },
    { id: 'library', label: '图鉴', icon: Compass },
    { id: 'practice', label: '练习', icon: Layers },
    { id: 'journal', label: '日记', icon: BookOpen, badge: journal.length || undefined },
  ]

  return (
    <div className="starfield relative flex min-h-screen flex-col">
      {/* Subtle top hairline glow */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d4b06a]/45 to-transparent" />

      {/* Minimal Header + Quiet Pill Navigation */}
      <header className="mx-auto w-full max-w-5xl px-5 pb-4 pt-8 text-center sm:pt-10">
        <button
          type="button"
          onClick={() => {
            clearTimer()
            setActiveTab('draw')
            setStage('setup')
          }}
          className="cursor-pointer transition-opacity hover:opacity-85 focus:outline-none"
        >
          <div className="mb-1 flex items-center justify-center gap-3 text-[10px] tracking-[0.38em] text-[#d4b06a]/80">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#d4b06a]/60" />
            <span>TAROT</span>
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#d4b06a]/60" />
          </div>
          <h1 className="font-serif-sc text-2xl font-semibold tracking-[0.22em] text-[#f4ebd8] sm:text-3xl">
            星语塔罗
          </h1>
          <p className="mt-1.5 text-xs tracking-[0.18em] text-[#8f9ab0]">
            静心提问 · 抽牌觉察 · 学习复盘
          </p>
        </button>

        {/* Primary Tab Bar */}
        <nav
          aria-label="主导航"
          className="mt-5 inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-[#d4b06a]/18 bg-[#0c1426]/80 p-1 backdrop-blur-sm"
        >
          {navItems.map(({ id, label, icon: Icon, badge }) => {
            const active = activeTab === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs tracking-[0.12em] transition-all sm:px-5 ${
                  active
                    ? 'border border-[#d4b06a]/55 bg-[#d4b06a]/18 text-[#f7e5be]'
                    : 'border border-transparent text-[#9aa4b8] hover:text-[#e8dec9]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
                {badge !== undefined && (
                  <span
                    className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[9px] leading-none ${
                      active
                        ? 'bg-[#d4b06a]/30 text-[#f9ebd0]'
                        : 'bg-white/[0.08] text-[#9aa4b8]'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className={`mx-auto w-full flex-1 px-4 pb-14 pt-3 sm:px-6 ${mainMaxWidth}`}>
        {activeTab === 'draw' && stage === 'setup' && (
          <SetupStage
            question={question}
            onQuestionChange={setQuestion}
            activeCategory={activeCategory}
            onSelectCategory={handleSelectCategory}
            selectedSpreadId={selectedSpreadId}
            onSelectSpread={setSelectedSpreadId}
            selectedPresetId={selectedPresetId}
            onSelectPreset={setSelectedPresetId}
            deckScope={deckScope}
            onDeckScopeChange={setDeckScope}
            allowReversed={allowReversed}
            onAllowReversedChange={setAllowReversed}
            onStartDraw={initFreshDeck}
          />
        )}

        {activeTab === 'draw' && stage === 'draw' && (
          <DrawStage
            question={question}
            spreadName={currentSpread.name}
            presetLabel={presetLabel}
            positions={positions}
            deck={deck}
            pickedIndices={pickedIndices}
            onPickCard={handlePickCard}
            onQuickDraw={handleQuickDraw}
            onReshuffle={initFreshDeck}
            onBack={() => {
              clearTimer()
              setStage('setup')
            }}
          />
        )}

        {activeTab === 'draw' && stage === 'reading' && (
          <ReadingStage
            question={question}
            spread={currentSpread}
            presetLabel={presetLabel}
            deckScope={deckScope}
            allowReversed={allowReversed}
            drawnCards={drawnCards}
            isSavedToJournal={currentReadingSaved}
            onOpenJournal={() => {
              setActiveTab('journal')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            onRevealCard={handleRevealCard}
            onRevealAll={handleRevealAll}
            onRedrawSame={initFreshDeck}
            onNewQuestion={() => {
              clearTimer()
              setQuestion('')
              setStage('setup')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        )}

        {activeTab === 'library' && <LibraryView mastery={mastery} />}

        {activeTab === 'practice' && (
          <PracticeView
            mastery={mastery}
            onMarkMastery={handleMarkMastery}
            onResetMastery={handleResetMastery}
            onSavePractice={addJournalEntry}
          />
        )}

        {activeTab === 'journal' && (
          <JournalView
            entries={journal}
            onUpdateEntry={handleUpdateJournalEntry}
            onDeleteEntry={handleDeleteJournalEntry}
            onGoDraw={() => {
              setActiveTab('draw')
              setStage('setup')
            }}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="mx-auto w-full max-w-5xl border-t border-[#d4b06a]/10 px-5 py-6 text-center text-[11px] leading-relaxed text-[#6f7a90]">
        塔罗牌仅供自我觉察与思考参考，不替代医疗、法律或重大现实决策 · 牌面为 1909 年公有领域韦特塔罗原版 · 记录仅存于当前浏览器本地
      </footer>
    </div>
  )
}
