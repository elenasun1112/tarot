import type { DrawnCard, SpreadDefinition } from '../types/tarot'

export function buildReadingPrompt(params: {
  question: string
  spread: SpreadDefinition
  presetLabel?: string
  allowReversed: boolean
  deckScopeLabel: string
  drawnCards: DrawnCard[]
}): string {
  const { question, spread, presetLabel, allowReversed, deckScopeLabel, drawnCards } = params
  const trimmedQuestion = question.trim() || '（未输入具体问题，请结合整体能量给予指引）'
  const spreadTitle = presetLabel ? `${spread.name}（${presetLabel}）` : spread.name

  const cardLines = drawnCards.map((item, idx) => {
    const orientation = item.isReversed ? '逆位' : '正位'
    const detail = item.isReversed ? item.card.reversed : item.card.upright
    const keywords = detail.keywords.join(' / ')
    return `${idx + 1}. 【${item.positionName}】${item.card.name}（${item.card.enName}）- ${orientation}
   - 牌位含义：${item.positionMeaning}
   - 关键词：${keywords} | 元素：${item.card.element}`
  })

  return `你是一位克制、敏锐、富有同理心的韦特塔罗解牌师。请基于以下抽牌信息，为我做一次结构清晰、接地气、不宿命论的中文解读：

- 我的问题：${trimmedQuestion}
- 使用牌阵：${spreadTitle}
- 抽牌设置：${deckScopeLabel}，${allowReversed ? '包含正逆位' : '仅正位'}

抽到的牌面：
${cardLines.join('\n')}

请按以下结构回应：
1. 整体能量与核心回应（2-3 句话点出大方向，注意观察大阿卡那比例与元素分布）
2. 逐张牌位解读（紧扣我的问题与牌位含义，不要只是背诵通用牌义）
3. 牌与牌之间的联系与转折点
4. 1-3 条具体、温和、可执行的行动建议或自我反思问题`
}
