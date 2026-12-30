import { Layers, PenLine } from 'lucide-react'
import { useState } from 'react'
import type { JournalEntry, MasteryStatus } from '../types/tarot'
import { FlashcardPractice } from './FlashcardPractice'
import { MockReadingPractice } from './MockReadingPractice'

interface PracticeViewProps {
  mastery: Record<string, MasteryStatus>
  onMarkMastery: (cardId: string, status: MasteryStatus) => void
  onResetMastery: () => void
  onSavePractice: (entry: JournalEntry) => void
}

export function PracticeView({
  mastery,
  onMarkMastery,
  onResetMastery,
  onSavePractice,
}: PracticeViewProps) {
  const [mode, setMode] = useState<'flashcards' | 'mock'>('flashcards')

  return (
    <div className="space-y-6">
      {/* Sub-mode switcher */}
      <div className="flex justify-center">
        <div className="inline-flex rounded-full border border-[#d4b06a]/22 bg-[#0d1527]/80 p-1">
          <button
            type="button"
            onClick={() => setMode('flashcards')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-1.5 text-xs tracking-wider transition-all ${
              mode === 'flashcards'
                ? 'bg-[#d4b06a]/20 text-[#f5e3be]'
                : 'text-[#9aa4b8] hover:text-[#e5dbc6]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            闪卡记忆
          </button>
          <button
            type="button"
            onClick={() => setMode('mock')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-1.5 text-xs tracking-wider transition-all ${
              mode === 'mock'
                ? 'bg-[#d4b06a]/20 text-[#f5e3be]'
                : 'text-[#9aa4b8] hover:text-[#e5dbc6]'
            }`}
          >
            <PenLine className="h-3.5 w-3.5" />
            模拟解牌
          </button>
        </div>
      </div>

      {mode === 'flashcards' ? (
        <FlashcardPractice
          mastery={mastery}
          onMarkMastery={onMarkMastery}
          onResetMastery={onResetMastery}
        />
      ) : (
        <MockReadingPractice onSavePractice={onSavePractice} />
      )}
    </div>
  )
}
