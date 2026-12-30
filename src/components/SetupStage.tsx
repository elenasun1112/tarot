import { Sparkles } from 'lucide-react'
import { QUESTION_CATEGORIES, SPREADS } from '../data/spreads'
import type { DeckScope, QuestionCategoryId, SpreadId } from '../types/tarot'

interface SetupStageProps {
  question: string
  onQuestionChange: (val: string) => void
  activeCategory: QuestionCategoryId
  onSelectCategory: (catId: QuestionCategoryId) => void
  selectedSpreadId: SpreadId
  onSelectSpread: (spreadId: SpreadId) => void
  selectedPresetId: string
  onSelectPreset: (presetId: string) => void
  deckScope: DeckScope
  onDeckScopeChange: (scope: DeckScope) => void
  allowReversed: boolean
  onAllowReversedChange: (val: boolean) => void
  onStartDraw: () => void
}

export function SetupStage({
  question,
  onQuestionChange,
  activeCategory,
  onSelectCategory,
  selectedSpreadId,
  onSelectSpread,
  selectedPresetId,
  onSelectPreset,
  deckScope,
  onDeckScopeChange,
  allowReversed,
  onAllowReversedChange,
  onStartDraw,
}: SetupStageProps) {
  const currentCategory =
    QUESTION_CATEGORIES.find((c) => c.id === activeCategory) ?? QUESTION_CATEGORIES[0]
  const currentSpread = SPREADS.find((s) => s.id === selectedSpreadId) ?? SPREADS[0]

  return (
    <div className="animate-fade-up mx-auto w-full max-w-3xl space-y-8">
      {/* Question Box */}
      <section className="rounded-2xl border border-[#d4b06a]/20 bg-[#0d1527]/75 p-5 shadow-[0_16px_48px_rgba(0,0,0,0.35)] backdrop-blur-sm sm:p-7">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <label
            htmlFor="tarot-question"
            className="font-serif-sc text-base tracking-[0.12em] text-[#f0d8a8]"
          >
            写下你此刻想问的问题
          </label>
          <span className="text-xs text-[#8f9ab0]">
            建议问开放式问题（如何 / 什么 / 趋势）
          </span>
        </div>

        <textarea
          id="tarot-question"
          rows={2}
          value={question}
          onChange={(e) => onQuestionChange(e.target.value)}
          placeholder="例如：未来三个月，我在工作上最该专注什么？（留空也可以直接抽今日指引）"
          className="w-full resize-none rounded-xl border border-[#d4b06a]/20 bg-[#070c17]/80 px-4 py-3 text-sm leading-relaxed text-[#f3ead6] placeholder:text-[#68738a] focus:border-[#d4b06a]/65 focus:outline-none focus:ring-1 focus:ring-[#d4b06a]/30 sm:text-[15px]"
        />

        {/* Category Tabs */}
        <div className="mt-4 flex flex-wrap gap-2">
          {QUESTION_CATEGORIES.map((cat) => {
            const active = cat.id === activeCategory
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`cursor-pointer rounded-full border px-3.5 py-1 text-xs tracking-wider transition-all ${
                  active
                    ? 'border-[#d4b06a]/70 bg-[#d4b06a]/15 text-[#f4dfb4]'
                    : 'border-white/10 bg-white/[0.02] text-[#9aa4b8] hover:border-[#d4b06a]/35 hover:text-[#e5dbc6]'
                }`}
              >
                {cat.label}
              </button>
            )
          })}
        </div>

        {/* Template suggestions */}
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {currentCategory.templates.map((tpl) => {
            const selected = question.trim() === tpl
            return (
              <button
                key={tpl}
                type="button"
                onClick={() => {
                  onQuestionChange(tpl)
                  onSelectSpread(currentCategory.recommendedSpread)
                  if (currentCategory.recommendedPresetId) {
                    onSelectPreset(currentCategory.recommendedPresetId)
                  }
                }}
                className={`cursor-pointer rounded-lg border px-3 py-2 text-left text-xs leading-relaxed transition-all ${
                  selected
                    ? 'border-[#d4b06a]/55 bg-[#d4b06a]/10 text-[#f3e6ca]'
                    : 'border-white/[0.06] bg-white/[0.015] text-[#b4bece] hover:border-[#d4b06a]/30 hover:bg-[#d4b06a]/[0.05] hover:text-[#efe7d6]'
                }`}
              >
                {tpl}
              </button>
            )
          })}
        </div>
      </section>

      {/* Spread Selection */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-serif-sc text-base tracking-[0.12em] text-[#f0d8a8]">
            选择牌阵
          </h2>
          <span className="text-xs text-[#8f9ab0]">
            共 {currentSpread.cardCount} 张牌 · {currentSpread.bestFor}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SPREADS.map((spread) => {
            const active = spread.id === selectedSpreadId
            return (
              <button
                key={spread.id}
                type="button"
                onClick={() => onSelectSpread(spread.id)}
                className={`group cursor-pointer rounded-xl border p-4 text-left transition-all ${
                  active
                    ? 'border-[#d4b06a]/75 bg-gradient-to-b from-[#1a243d]/90 to-[#11192d]/90 shadow-[0_0_24px_rgba(212,176,106,0.12)]'
                    : 'border-white/[0.09] bg-[#0d1527]/55 hover:border-[#d4b06a]/40 hover:bg-[#121c33]/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-serif-sc text-sm font-semibold tracking-wider ${
                      active ? 'text-[#f6e2b8]' : 'text-[#e5dbc6]'
                    }`}
                  >
                    {spread.name}
                  </span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      active
                        ? 'bg-[#d4b06a]/20 text-[#f0d8a8]'
                        : 'bg-white/[0.06] text-[#8f9ab0]'
                    }`}
                  >
                    {spread.cardCount} 张
                  </span>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-[#9aa4b8]">
                  {spread.shortDesc}
                </p>
              </button>
            )
          })}
        </div>

        {/* Preset switcher for 3-card spread */}
        {currentSpread.presets && (
          <div className="flex flex-wrap items-center gap-2 px-1 pt-1">
            <span className="text-xs text-[#8f9ab0]">牌位维度：</span>
            {currentSpread.presets.map((preset) => {
              const active = preset.id === selectedPresetId
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-xs transition-all ${
                    active
                      ? 'border-[#d4b06a]/65 bg-[#d4b06a]/15 text-[#f4dfb4]'
                      : 'border-white/10 text-[#9aa4b8] hover:border-[#d4b06a]/35 hover:text-[#e5dbc6]'
                  }`}
                >
                  {preset.label}
                </button>
              )
            })}
          </div>
        )}
      </section>

      {/* Deck settings + Start CTA */}
      <section className="flex flex-col items-center justify-between gap-4 border-t border-[#d4b06a]/15 pt-6 sm:flex-row">
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
          <div className="flex overflow-hidden rounded-full border border-white/12 bg-[#0d1527]/80">
            <button
              type="button"
              onClick={() => onDeckScopeChange('all')}
              className={`cursor-pointer px-3 py-1.5 transition-colors ${
                deckScope === 'all'
                  ? 'bg-[#d4b06a]/20 text-[#f4dfb4]'
                  : 'text-[#8f9ab0] hover:text-[#e5dbc6]'
              }`}
            >
              完整 78 张
            </button>
            <button
              type="button"
              onClick={() => onDeckScopeChange('major')}
              className={`cursor-pointer border-l border-white/10 px-3 py-1.5 transition-colors ${
                deckScope === 'major'
                  ? 'bg-[#d4b06a]/20 text-[#f4dfb4]'
                  : 'text-[#8f9ab0] hover:text-[#e5dbc6]'
              }`}
            >
              仅大牌 22 张
            </button>
          </div>

          <button
            type="button"
            onClick={() => onAllowReversedChange(!allowReversed)}
            className={`cursor-pointer rounded-full border px-3.5 py-1.5 transition-all ${
              allowReversed
                ? 'border-[#d4b06a]/45 bg-[#d4b06a]/12 text-[#f0d8a8]'
                : 'border-white/12 bg-[#0d1527]/80 text-[#8f9ab0]'
            }`}
          >
            {allowReversed ? '已开启正逆位' : '仅使用正位'}
          </button>
        </div>

        <button
          type="button"
          onClick={onStartDraw}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#d4b06a]/80 bg-gradient-to-r from-[#d4b06a]/25 via-[#e0be78]/30 to-[#d4b06a]/25 px-8 py-3 font-serif-sc text-sm font-semibold tracking-[0.18em] text-[#f9ebd0] shadow-[0_0_28px_rgba(212,176,106,0.2)] transition-all hover:scale-[1.02] hover:border-[#f0d8a8] hover:shadow-[0_0_36px_rgba(212,176,106,0.32)] active:scale-[0.99]"
        >
          <Sparkles className="h-4 w-4 text-[#f0d8a8]" />
          开始洗牌
        </button>
      </section>
    </div>
  )
}
