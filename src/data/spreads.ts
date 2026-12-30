import type { QuestionCategory, SpreadDefinition } from '../types/tarot'

export const SPREADS: SpreadDefinition[] = [
  {
    id: 'single',
    name: '单张牌',
    shortDesc: '聚焦当下，一眼抓住核心提示',
    cardCount: 1,
    bestFor: '每日指引、简单提问、新手练习',
    positions: [
      { name: '核心指引', meaning: '当下最值得你留意的信息、能量或方向。' },
    ],
  },
  {
    id: 'three',
    name: '三张牌阵',
    shortDesc: '最经典万能的展开方式，可切换解读维度',
    cardCount: 3,
    bestFor: '日常困惑、趋势梳理、行动建议',
    positions: [
      { name: '过去', meaning: '推动当前局面的成因、背景或已发生的影响。' },
      { name: '现在', meaning: '你此刻所处的状态、核心课题或真实感受。' },
      { name: '未来', meaning: '顺着当前轨迹发展下去，最可能显现的趋势。' },
    ],
    presets: [
      {
        id: 'time',
        label: '过去 / 现在 / 未来',
        positions: [
          { name: '过去', meaning: '推动当前局面的成因、背景或已发生的影响。' },
          { name: '现在', meaning: '你此刻所处的状态、核心课题或真实感受。' },
          { name: '未来', meaning: '顺着当前轨迹发展下去，最可能显现的趋势。' },
        ],
      },
      {
        id: 'situation',
        label: '现状 / 阻碍 / 建议',
        positions: [
          { name: '现状', meaning: '事情目前最真实的样貌与处境。' },
          { name: '阻碍', meaning: '当前卡住你、容易忽略或需要面对的阻力。' },
          { name: '建议', meaning: '能帮助你推进局面、最务实的行动方向。' },
        ],
      },
      {
        id: 'mind',
        label: '想法 / 感受 / 行动',
        positions: [
          { name: '想法', meaning: '你理性层面如何看待与评估这件事。' },
          { name: '感受', meaning: '你内心深处真正的情绪、渴望或顾虑。' },
          { name: '行动', meaning: '结合理智与直觉，接下来适合迈出的一步。' },
        ],
      },
    ],
  },
  {
    id: 'choice',
    name: '二选一牌阵',
    shortDesc: '横向对照两个选项的发展脉络与结果',
    cardCount: 5,
    bestFor: '换工作、Offer 抉择、去留决定',
    positions: [
      { name: '当下处境', meaning: '你目前站在什么样的节点上，做决定时的核心状态。', group: 'center' },
      { name: '选择 A · 过程', meaning: '如果选择 A，推进过程中会遇到的状态与课题。', group: 'a' },
      { name: '选择 A · 结果', meaning: '选择 A 顺势发展后，可能带来的收获与影响。', group: 'a' },
      { name: '选择 B · 过程', meaning: '如果选择 B，推进过程中会遇到的状态与课题。', group: 'b' },
      { name: '选择 B · 结果', meaning: '选择 B 顺势发展后，可能带来的收获与影响。', group: 'b' },
    ],
  },
  {
    id: 'relationship',
    name: '关系牌阵',
    shortDesc: '看见彼此位置、互动模式与关系走向',
    cardCount: 5,
    bestFor: '感情发展、合作关系、人际沟通',
    positions: [
      { name: '你的状态', meaning: '你在这段关系里的心态、期待与投入方式。' },
      { name: '对方的状态', meaning: '对方目前可能呈现的态度、立场与感受。' },
      { name: '关系现状', meaning: '双方之间此刻真实存在的连接与互动氛围。' },
      { name: '核心课题', meaning: '彼此需要沟通、理解或面对的关键议题。' },
      { name: '走向与建议', meaning: '这段关系接下来的发展方向，以及可参考的做法。' },
    ],
  },
]

export const QUESTION_CATEGORIES: QuestionCategory[] = [
  {
    id: 'love',
    label: '感情关系',
    recommendedSpread: 'relationship',
    templates: [
      '未来三个月，我和 TA 的关系会如何发展？',
      '在这段关系里，我最需要看清或调整的是什么？',
      '我和对方目前各自处于怎样的心态？',
      '我该如何更好地迎接一段健康的关系？',
    ],
  },
  {
    id: 'career',
    label: '事业学业',
    recommendedSpread: 'three',
    recommendedPresetId: 'situation',
    templates: [
      '接下来半年，我的工作重心应该放在哪里？',
      '目前这份工作或项目里，我忽略了什么机会？',
      '面对这次面试 / 考核，我需要注意什么？',
      '我该如何突破当下的职业或学习瓶颈？',
    ],
  },
  {
    id: 'decision',
    label: '决策选择',
    recommendedSpread: 'choice',
    templates: [
      '选项 A 和选项 B，各自会带给我怎样的发展？',
      '留在现状还是尝试新方向，我更该看重什么？',
      '如果我决定做出改变，可能遇到的挑战是什么？',
      '做这个决定之前，我还有哪些盲区没考虑清楚？',
    ],
  },
  {
    id: 'growth',
    label: '自我成长',
    recommendedSpread: 'three',
    recommendedPresetId: 'mind',
    templates: [
      '最近让我感到内耗或焦虑的核心原因是什么？',
      '此刻的生命阶段，我正在学习什么重要课题？',
      '我该如何找回内在的节奏与行动力？',
      '有哪些压抑的感受或需求正在提醒我留意？',
    ],
  },
  {
    id: 'daily',
    label: '每日指引',
    recommendedSpread: 'single',
    templates: [
      '今天最适合我保持怎样的心态与能量？',
      '今天有哪些小细节值得我特别留意？',
      '本周我可以给自己设定怎样的一个小主题？',
      '给此刻略感迷茫的我一句提醒吧。',
    ],
  },
]

export function getSpreadPositions(spread: SpreadDefinition, presetId?: string) {
  if (spread.presets && spread.presets.length > 0) {
    const matched = spread.presets.find((p) => p.id === presetId) ?? spread.presets[0]
    return { positions: matched.positions, presetLabel: matched.label }
  }
  return { positions: spread.positions, presetLabel: undefined }
}
