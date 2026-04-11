/**
 * QuizCatalog — 静态题库数据
 * MBTI 20 题完整版 + 情商/职业/大五/压力/创造力简化版
 */
import {
  QuizCategory, Question, QuestionOption,
  Dimension
} from './QuizModels'

// ============================================================
// 分类目录
// ============================================================

export const CATEGORIES: QuizCategory[] = [
  {
    id: 'mbti', name: 'MBTI 性格测试',
    description: '探索你的性格类型，了解你如何看待世界和做出决定',
    icon: '\u{1F9EC}', questionCount: 20, estimatedMinutes: 8,
    color: '#6366F1'
  },
  {
    id: 'eq', name: '情商测试',
    description: '了解你的情绪智力水平，提升人际交往能力',
    icon: '\u{1F49C}', questionCount: 15, estimatedMinutes: 6,
    color: '#EC4899'
  },
  {
    id: 'career', name: '职业倾向测试',
    description: '发现最适合你的职业方向，规划未来发展',
    icon: '\u{1F4BC}', questionCount: 18, estimatedMinutes: 7,
    color: '#F59E0B'
  },
  {
    id: 'bigfive', name: '大五人格测试',
    description: '科学量化你的五大人格维度（Coming Soon）',
    icon: '\u{1F52E}', questionCount: 0, estimatedMinutes: 0,
    color: '#8B5CF6'
  },
  {
    id: 'stress', name: '压力指数测试',
    description: '评估你的压力水平，学会健康应对（Coming Soon）',
    icon: '\u{1F32A}', questionCount: 0, estimatedMinutes: 0,
    color: '#EF4444'
  },
  {
    id: 'creativity', name: '创造力测试',
    description: '测测你的创新思维和创造力水平（Coming Soon）',
    icon: '\u{1F4A1}', questionCount: 0, estimatedMinutes: 0,
    color: '#10B981'
  },
]

// ============================================================
// 维度定义
// ============================================================

export const MBTI_DIMENSIONS: Dimension[] = [
  { key: 'EI', name: '能量方向', leftLabel: 'E 外向', rightLabel: 'I 内向' },
  { key: 'SN', name: '信息获取', leftLabel: 'S 感觉', rightLabel: 'N 直觉' },
  { key: 'TF', name: '决策方式', leftLabel: 'T 思考', rightLabel: 'F 情感' },
  { key: 'JP', name: '生活方式', leftLabel: 'J 判断', rightLabel: 'P 感知' },
]

export const EQ_DIMENSIONS: Dimension[] = [
  { key: 'self', name: '自我认知', leftLabel: '低', rightLabel: '高' },
  { key: 'social', name: '社交能力', leftLabel: '低', rightLabel: '高' },
  { key: 'manage', name: '情绪管理', leftLabel: '低', rightLabel: '高' },
]

export const CAREER_DIMENSIONS: Dimension[] = [
  { key: 'tech', name: '技术型', leftLabel: '不倾向', rightLabel: '强倾向' },
  { key: 'social_svc', name: '社会型', leftLabel: '不倾向', rightLabel: '强倾向' },
  { key: 'art', name: '艺术型', leftLabel: '不倾向', rightLabel: '强倾向' },
  { key: 'manage_type', name: '管理型', leftLabel: '不倾向', rightLabel: '强倾向' },
]

// ============================================================
// MBTI 完整 20 题题库（每维度 5 题）
// ============================================================

export const MBTI_QUESTIONS: Question[] = [
  // ---- E/I 维度 (5 题) ----
  {
    id: 'mbti_01', categoryId: 'mbti', dimension: 'EI',
    text: '在聚会上，你通常会：',
    type: 'single',
    options: [
      { id: 'a', text: '主动和很多人聊天，享受热闹', score: 2 },
      { id: 'b', text: '和少数几个熟人待在一起', score: 0 },
      { id: 'c', text: '找个安静的角落玩手机', score: -2 },
    ]
  },
  {
    id: 'mbti_02', categoryId: 'mbti', dimension: 'EI',
    text: '周末你更倾向于：',
    type: 'single',
    options: [
      { id: 'a', text: '约朋友出去逛街、聚餐', score: 2 },
      { id: 'b', text: '在家看书、追剧或做手工', score: -2 },
    ]
  },
  {
    id: 'mbti_03', categoryId: 'mbti', dimension: 'EI',
    text: '长时间独处后，你的感受是：',
    type: 'single',
    options: [
      { id: 'a', text: '精力充沛，很享受', score: -2 },
      { id: 'b', text: '开始觉得无聊，想找人说说话', score: 2 },
    ]
  },
  {
    id: 'mbti_04', categoryId: 'mbti', dimension: 'EI',
    text: '面对一个新项目，你更喜欢：',
    type: 'single',
    options: [
      { id: 'a', text: '先和大家讨论再动手', score: 2 },
      { id: 'b', text: '先自己想清楚再和人交流', score: -2 },
    ]
  },
  {
    id: 'mbti_05', categoryId: 'mbti', dimension: 'EI',
    text: '你更理想的充电方式是：',
    type: 'single',
    options: [
      { id: 'a', text: '参加一场热闹的活动', score: 2 },
      { id: 'b', text: '独自散步或冥想', score: -2 },
    ]
  },

  // ---- S/N 维度 (5 题) ----
  {
    id: 'mbti_06', categoryId: 'mbti', dimension: 'SN',
    text: '学习新知识时，你更关注：',
    type: 'single',
    options: [
      { id: 'a', text: '具体的步骤和实际案例', score: 2 },
      { id: 'b', text: '背后的原理和整体框架', score: -2 },
    ]
  },
  {
    id: 'mbti_07', categoryId: 'mbti', dimension: 'SN',
    text: '你更信赖的是：',
    type: 'single',
    options: [
      { id: 'a', text: '亲身经历和可验证的事实', score: 2 },
      { id: 'b', text: '直觉和灵感', score: -2 },
    ]
  },
  {
    id: 'mbti_08', categoryId: 'mbti', dimension: 'SN',
    text: '描述一件事时，你倾向于：',
    type: 'single',
    options: [
      { id: 'a', text: '按时间顺序详实地叙述', score: 2 },
      { id: 'b', text: '用比喻和联想来表达', score: -2 },
    ]
  },
  {
    id: 'mbti_09', categoryId: 'mbti', dimension: 'SN',
    text: '对未来的规划，你更看重：',
    type: 'single',
    options: [
      { id: 'a', text: '脚踏实地执行短期目标', score: 2 },
      { id: 'b', text: '描绘远大愿景和可能性', score: -2 },
    ]
  },
  {
    id: 'mbti_10', categoryId: 'mbti', dimension: 'SN',
    text: '阅读小说时，你更喜欢：',
    type: 'single',
    options: [
      { id: 'a', text: '细节丰富、贴近现实的描写', score: 2 },
      { id: 'b', text: '天马行空的想象和隐喻', score: -2 },
    ]
  },

  // ---- T/F 维度 (5 题) ----
  {
    id: 'mbti_11', categoryId: 'mbti', dimension: 'TF',
    text: '做重要决定时，你更依赖：',
    type: 'single',
    options: [
      { id: 'a', text: '逻辑分析和数据支撑', score: 2 },
      { id: 'b', text: '内心的价值观和对他人的影响', score: -2 },
    ]
  },
  {
    id: 'mbti_12', categoryId: 'mbti', dimension: 'TF',
    text: '朋友遇到问题时，你通常：',
    type: 'single',
    options: [
      { id: 'a', text: '帮忙分析原因并提出解决方案', score: 2 },
      { id: 'b', text: '先安慰对方，表达理解和支持', score: -2 },
    ]
  },
  {
    id: 'mbti_13', categoryId: 'mbti', dimension: 'TF',
    text: '团队中出现分歧，你认为最重要的是：',
    type: 'single',
    options: [
      { id: 'a', text: '找到最优的解决方案', score: 2 },
      { id: 'b', text: '维护团队成员之间的关系', score: -2 },
    ]
  },
  {
    id: 'mbti_14', categoryId: 'mbti', dimension: 'TF',
    text: '对别人的批评，你更容易接受：',
    type: 'single',
    options: [
      { id: 'a', text: '基于事实和逻辑的客观评价', score: 2 },
      { id: 'b', text: '委婉但真诚的建议', score: -2 },
    ]
  },
  {
    id: 'mbti_15', categoryId: 'mbti', dimension: 'TF',
    text: '评价一个人的工作表现时，你更看重：',
    type: 'single',
    options: [
      { id: 'a', text: '成果的质量和效率', score: 2 },
      { id: 'b', text: '付出的努力和积极的态度', score: -2 },
    ]
  },

  // ---- J/P 维度 (5 题) ----
  {
    id: 'mbti_16', categoryId: 'mbti', dimension: 'JP',
    text: '对于旅行，你更倾向于：',
    type: 'single',
    options: [
      { id: 'a', text: '提前规划好详细行程', score: 2 },
      { id: 'b', text: '随性而行，走到哪算哪', score: -2 },
    ]
  },
  {
    id: 'mbti_17', categoryId: 'mbti', dimension: 'JP',
    text: '你的工作桌面通常是：',
    type: 'single',
    options: [
      { id: 'a', text: '整整齐齐，物品分类归位', score: 2 },
      { id: 'b', text: '有点乱但我知道东西在哪', score: -2 },
    ]
  },
  {
    id: 'mbti_18', categoryId: 'mbti', dimension: 'JP',
    text: '面对截止日期，你通常：',
    type: 'single',
    options: [
      { id: 'a', text: '提前完成，留出缓冲时间', score: 2 },
      { id: 'b', text: '最后关头灵感爆发完成', score: -2 },
    ]
  },
  {
    id: 'mbti_19', categoryId: 'mbti', dimension: 'JP',
    text: '规则对你的意义是：',
    type: 'single',
    options: [
      { id: 'a', text: '保证效率和质量的重要框架', score: 2 },
      { id: 'b', text: '可以灵活变通的建议', score: -2 },
    ]
  },
  {
    id: 'mbti_20', categoryId: 'mbti', dimension: 'JP',
    text: '开始新的一周，你更倾向于：',
    type: 'single',
    options: [
      { id: 'a', text: '列出待办清单按优先级执行', score: 2 },
      { id: 'b', text: '随机应变，根据当天心情安排', score: -2 },
    ]
  },
]

// ============================================================
// 情商测试 15 题
// ============================================================

export const EQ_QUESTIONS: Question[] = [
  {
    id: 'eq_01', categoryId: 'eq', dimension: 'self',
    text: '你能准确识别自己当下的情绪吗？',
    type: 'single',
    options: [
      { id: 'a', text: '总是能清晰感知', score: 2 },
      { id: 'b', text: '大多数时候能意识到', score: 1 },
      { id: 'c', text: '经常搞不清自己的感受', score: 0 },
    ]
  },
  {
    id: 'eq_02', categoryId: 'eq', dimension: 'self',
    text: '当你感到沮丧时，你通常会：',
    type: 'single',
    options: [
      { id: 'a', text: '分析原因并积极调整', score: 2 },
      { id: 'b', text: '找朋友倾诉', score: 1 },
      { id: 'c', text: '任由情绪影响行动', score: 0 },
    ]
  },
  {
    id: 'eq_03', categoryId: 'eq', dimension: 'self',
    text: '面对压力，你的反应是：',
    type: 'single',
    options: [
      { id: 'a', text: '冷静应对，分解问题', score: 2 },
      { id: 'b', text: '有些焦虑但能控制', score: 1 },
      { id: 'c', text: '容易崩溃或逃避', score: 0 },
    ]
  },
  {
    id: 'eq_04', categoryId: 'eq', dimension: 'self',
    text: '你清楚自己的优缺点吗？',
    type: 'single',
    options: [
      { id: 'a', text: '非常清楚，能客观评价', score: 2 },
      { id: 'b', text: '大致了解', score: 1 },
      { id: 'c', text: '不太确定', score: 0 },
    ]
  },
  {
    id: 'eq_05', categoryId: 'eq', dimension: 'social',
    text: '在社交场合，你能快速感知气氛变化吗？',
    type: 'single',
    options: [
      { id: 'a', text: '非常敏锐', score: 2 },
      { id: 'b', text: '有时能注意到', score: 1 },
      { id: 'c', text: '很少注意到', score: 0 },
    ]
  },
  {
    id: 'eq_06', categoryId: 'eq', dimension: 'social',
    text: '朋友心情不好但没有明说时，你能察觉吗？',
    type: 'single',
    options: [
      { id: 'a', text: '几乎总能发现', score: 2 },
      { id: 'b', text: '偶尔能发现', score: 1 },
      { id: 'c', text: '很难察觉', score: 0 },
    ]
  },
  {
    id: 'eq_07', categoryId: 'eq', dimension: 'social',
    text: '与他人发生冲突时，你倾向于：',
    type: 'single',
    options: [
      { id: 'a', text: '冷静沟通，寻找双赢方案', score: 2 },
      { id: 'b', text: '先退让，事后再说', score: 1 },
      { id: 'c', text: '据理力争，不服就干', score: 0 },
    ]
  },
  {
    id: 'eq_08', categoryId: 'eq', dimension: 'social',
    text: '在团队合作中，你通常扮演什么角色？',
    type: 'single',
    options: [
      { id: 'a', text: '协调者，照顾每个人的感受', score: 2 },
      { id: 'b', text: '跟随者，配合团队需要', score: 1 },
      { id: 'c', text: '独立者，按自己方式做事', score: 0 },
    ]
  },
  {
    id: 'eq_09', categoryId: 'eq', dimension: 'social',
    text: '你能理解与自己完全不同的观点吗？',
    type: 'single',
    options: [
      { id: 'a', text: '能理解并尊重不同观点', score: 2 },
      { id: 'b', text: '有时觉得困难但会尝试', score: 1 },
      { id: 'c', text: '很难接受与自己不同的想法', score: 0 },
    ]
  },
  {
    id: 'eq_10', categoryId: 'eq', dimension: 'manage',
    text: '生气时你能控制住不发脾气吗？',
    type: 'single',
    options: [
      { id: 'a', text: '基本能控制，深呼吸后冷静', score: 2 },
      { id: 'b', text: '有时控制不住', score: 1 },
      { id: 'c', text: '经常控制不住', score: 0 },
    ]
  },
  {
    id: 'eq_11', categoryId: 'eq', dimension: 'manage',
    text: '面对负面情绪，你的恢复速度如何？',
    type: 'single',
    options: [
      { id: 'a', text: '很快，几小时就能调整好', score: 2 },
      { id: 'b', text: '需要一两天', score: 1 },
      { id: 'c', text: '会持续很久', score: 0 },
    ]
  },
  {
    id: 'eq_12', categoryId: 'eq', dimension: 'manage',
    text: '你能用语言准确表达自己的感受吗？',
    type: 'single',
    options: [
      { id: 'a', text: '可以清晰表达', score: 2 },
      { id: 'b', text: '有时词不达意', score: 1 },
      { id: 'c', text: '经常说不出来', score: 0 },
    ]
  },
  {
    id: 'eq_13', categoryId: 'eq', dimension: 'manage',
    text: '你在做重要决定时会考虑情绪因素吗？',
    type: 'single',
    options: [
      { id: 'a', text: '会意识到情绪对判断的影响并调整', score: 2 },
      { id: 'b', text: '偶尔会注意到', score: 1 },
      { id: 'c', text: '完全凭感觉做决定', score: 0 },
    ]
  },
  {
    id: 'eq_14', categoryId: 'eq', dimension: 'social',
    text: '在别人诉说烦恼时，你通常会：',
    type: 'single',
    options: [
      { id: 'a', text: '认真倾听，给予共情回应', score: 2 },
      { id: 'b', text: '听着但忍不住给建议', score: 1 },
      { id: 'c', text: '觉得不太会安慰人', score: 0 },
    ]
  },
  {
    id: 'eq_15', categoryId: 'eq', dimension: 'manage',
    text: '你对挫折的态度是：',
    type: 'single',
    options: [
      { id: 'a', text: '当作学习机会，调整心态', score: 2 },
      { id: 'b', text: '会有点难过但会继续前行', score: 1 },
      { id: 'c', text: '容易陷入自我怀疑', score: 0 },
    ]
  },
]

// ============================================================
// 职业倾向测试 18 题
// ============================================================

export const CAREER_QUESTIONS: Question[] = [
  {
    id: 'career_01', categoryId: 'career', dimension: 'tech',
    text: '你对解决复杂的技术难题有兴趣吗？',
    type: 'single',
    options: [
      { id: 'a', text: '非常有兴趣，越难越兴奋', score: 2 },
      { id: 'b', text: '有点兴趣', score: 1 },
      { id: 'c', text: '不太感兴趣', score: 0 },
    ]
  },
  {
    id: 'career_02', categoryId: 'career', dimension: 'tech',
    text: '你享受钻研一件事直到完全弄懂的过程吗？',
    type: 'single',
    options: [
      { id: 'a', text: '享受，这是我的乐趣', score: 2 },
      { id: 'b', text: '可以接受', score: 1 },
      { id: 'c', text: '更想了解大概就好', score: 0 },
    ]
  },
  {
    id: 'career_03', categoryId: 'career', dimension: 'tech',
    text: '面对一个新工具或系统，你倾向于：',
    type: 'single',
    options: [
      { id: 'a', text: '迫不及待地研究所有功能', score: 2 },
      { id: 'b', text: '先学会基本用法', score: 1 },
      { id: 'c', text: '让别人先研究，告诉我怎么用', score: 0 },
    ]
  },
  {
    id: 'career_04', categoryId: 'career', dimension: 'social_svc',
    text: '帮助别人解决问题让你有成就感吗？',
    type: 'single',
    options: [
      { id: 'a', text: '非常有成就感', score: 2 },
      { id: 'b', text: '还行，看情况', score: 1 },
      { id: 'c', text: '更喜欢解决自己的问题', score: 0 },
    ]
  },
  {
    id: 'career_05', categoryId: 'career', dimension: 'social_svc',
    text: '你愿意从事需要频繁与人沟通的工作吗？',
    type: 'single',
    options: [
      { id: 'a', text: '愿意，我喜欢与人交流', score: 2 },
      { id: 'b', text: '可以接受适度的沟通', score: 1 },
      { id: 'c', text: '更想减少不必要的社交', score: 0 },
    ]
  },
  {
    id: 'career_06', categoryId: 'career', dimension: 'social_svc',
    text: '看到有人遇到困难，你的第一反应是：',
    type: 'single',
    options: [
      { id: 'a', text: '主动上前帮忙', score: 2 },
      { id: 'b', text: '如果对方求助就帮', score: 1 },
      { id: 'c', text: '不关我事', score: 0 },
    ]
  },
  {
    id: 'career_07', categoryId: 'career', dimension: 'art',
    text: '你经常有创意灵感涌现吗？',
    type: 'single',
    options: [
      { id: 'a', text: '经常，脑子里总有新想法', score: 2 },
      { id: 'b', text: '偶尔有灵感', score: 1 },
      { id: 'c', text: '很少有新想法', score: 0 },
    ]
  },
  {
    id: 'career_08', categoryId: 'career', dimension: 'art',
    text: '你对设计、美术或音乐有浓厚兴趣吗？',
    type: 'single',
    options: [
      { id: 'a', text: '非常感兴趣，有自己的审美', score: 2 },
      { id: 'b', text: '有些兴趣', score: 1 },
      { id: 'c', text: '不太关注', score: 0 },
    ]
  },
  {
    id: 'career_09', categoryId: 'career', dimension: 'art',
    text: '你更享受创造过程还是完成结果？',
    type: 'single',
    options: [
      { id: 'a', text: '享受创造的过程本身', score: 2 },
      { id: 'b', text: '两者都喜欢', score: 1 },
      { id: 'c', text: '更在意结果', score: 0 },
    ]
  },
  {
    id: 'career_10', categoryId: 'career', dimension: 'manage_type',
    text: '你擅长组织协调团队工作吗？',
    type: 'single',
    options: [
      { id: 'a', text: '擅长，经常是团队领导者', score: 2 },
      { id: 'b', text: '可以胜任但不是首选', score: 1 },
      { id: 'c', text: '更想专注自己的事情', score: 0 },
    ]
  },
  {
    id: 'career_11', categoryId: 'career', dimension: 'manage_type',
    text: '面对需要做决策的时刻，你：',
    type: 'single',
    options: [
      { id: 'a', text: '果断决策并承担责任', score: 2 },
      { id: 'b', text: '收集信息后再做决定', score: 1 },
      { id: 'c', text: '希望有人帮我做决定', score: 0 },
    ]
  },
  {
    id: 'career_12', categoryId: 'career', dimension: 'manage_type',
    text: '你对管理资源和预算有兴趣吗？',
    type: 'single',
    options: [
      { id: 'a', text: '有兴趣，喜欢统筹安排', score: 2 },
      { id: 'b', text: '可以管理简单的', score: 1 },
      { id: 'c', text: '不喜欢这类事情', score: 0 },
    ]
  },
  {
    id: 'career_13', categoryId: 'career', dimension: 'tech',
    text: '你认为自己是一个擅长逻辑分析的人吗？',
    type: 'single',
    options: [
      { id: 'a', text: '非常擅长', score: 2 },
      { id: 'b', text: '还可以', score: 1 },
      { id: 'c', text: '不太擅长', score: 0 },
    ]
  },
  {
    id: 'career_14', categoryId: 'career', dimension: 'social_svc',
    text: '你觉得教育或医疗行业怎么样？',
    type: 'single',
    options: [
      { id: 'a', text: '很有意义，想从事', score: 2 },
      { id: 'b', text: '不错但不确定适合我', score: 1 },
      { id: 'c', text: '不感兴趣', score: 0 },
    ]
  },
  {
    id: 'career_15', categoryId: 'career', dimension: 'art',
    text: '你擅长用视觉方式表达想法吗（如 PPT、图表、手绘）？',
    type: 'single',
    options: [
      { id: 'a', text: '很擅长', score: 2 },
      { id: 'b', text: '一般般', score: 1 },
      { id: 'c', text: '不太行', score: 0 },
    ]
  },
  {
    id: 'career_16', categoryId: 'career', dimension: 'manage_type',
    text: '你享受制定计划和目标的感觉吗？',
    type: 'single',
    options: [
      { id: 'a', text: '享受，这让我有方向感', score: 2 },
      { id: 'b', text: '偶尔会制定', score: 1 },
      { id: 'c', text: '不喜欢被计划束缚', score: 0 },
    ]
  },
  {
    id: 'career_17', categoryId: 'career', dimension: 'tech',
    text: '你享受独自深入研究一个领域吗？',
    type: 'single',
    options: [
      { id: 'a', text: '享受独处的专注时光', score: 2 },
      { id: 'b', text: '有时需要陪伴和讨论', score: 1 },
      { id: 'c', text: '更喜欢协作工作', score: 0 },
    ]
  },
  {
    id: 'career_18', categoryId: 'career', dimension: 'manage_type',
    text: '你能接受带领团队时面临的责任和压力吗？',
    type: 'single',
    options: [
      { id: 'a', text: '能接受，觉得值得', score: 2 },
      { id: 'b', text: '有些担心但愿意尝试', score: 1 },
      { id: 'c', text: '不想承担那么大压力', score: 0 },
    ]
  },
]

// ============================================================
// 结果描述映射
// ============================================================

/** MBTI 类型描述 */
export const MBTI_DESCRIPTIONS: Record<string, string> = {
  'ISTJ': '检查员 — 严肃、安静、通过集中精力和全面性来获得成功。实际、有序、注重事实、合乎逻辑、现实和可靠。',
  'ISFJ': '保护者 — 安静、友好、有责任感和良知。坚定地完成自己的义务。',
  'INFJ': '咨询师 — 寻求思想、关系和物质等之间的意义和联系。希望了解什么能够激励人。',
  'INTJ': '策划者 — 在实现自己的想法和达成目标时有着独创性的驱动力。',
  'ISTP': '手艺人 — 灵活、善于分析。对新的经验有开放的态度。',
  'ISFP': '作曲家 — 安静、友好、敏感、和善。享受当下，享受周围发生的事。',
  'INFP': '治疗师 — 理想主义的、忠于自己的价值观和自己尊重的人。',
  'INTP': '建筑师 — 对任何感兴趣的事物都寻求发展出合理的解释。',
  'ESTP': '推广者 — 灵活、忍耐力强，实际地解决问题。注重眼前的事物。',
  'ESFP': '表演者 — 外向、友好、接受力强。热爱生活、热爱人类、热爱物质上的享受。',
  'ENFP': '冠军 — 热情洋溢、富有想象力。把生活看作充满可能性的。',
  'ENTP': '发明家 — 反应快、聪明，能够激励他人。善于找出问题的概念性解决方法。',
  'ESTJ': '监督者 — 实际、现实、注重事实。果断，快速行动去落实决定。',
  'ESFJ': '供应者 — 热心肠、有责任心、合作。希望周围的环境和谐而温暖。',
  'ENFJ': '教师 — 热情、为他人着想、积极回应、负责任。能够敏感地感知到他人的情感和需求。',
  'ENTJ': '元帅 — 坦率、果断，有天生的领导力。能很快识别不合理和低效的程序和政策。',
}

/** 情商结果描述 */
export const EQ_DESCRIPTIONS: Record<string, string> = {
  'high': '你的情商很高！你善于理解自己和他人的情绪，能够很好地管理情绪，在人际交往中游刃有余。',
  'medium': '你的情商处于中等水平。你在某些方面表现不错，但还有提升空间。建议多关注自我情绪觉察和同理心的培养。',
  'low': '你的情商有较大的提升空间。不用担心，情商是可以后天培养的。建议从识别和表达自己的情绪开始练习。',
}

/** 职业倾向结果描述 */
export const CAREER_DESCRIPTIONS: Record<string, string> = {
  'tech': '你更适合技术型职业！你擅长逻辑分析和深入研究，适合从事程序员、工程师、科研人员、数据分析师等工作。',
  'social_svc': '你更适合社会型职业！你关心他人、善于沟通，适合从事教师、心理咨询师、社工、医护等工作。',
  'art': '你更适合艺术型职业！你有丰富的创造力和审美能力，适合从事设计师、作家、音乐人、导演等工作。',
  'manage_type': '你更适合管理型职业！你有领导力和决策能力，适合从事项目经理、创业者、企业管理、咨询顾问等工作。',
}

// ============================================================
// 辅助：按分类 ID 获取题目
// ============================================================

export function getQuestionsByCategory(categoryId: string): Question[] {
  if (categoryId === 'mbti') return MBTI_QUESTIONS
  if (categoryId === 'eq') return EQ_QUESTIONS
  if (categoryId === 'career') return CAREER_QUESTIONS
  return []
}

export function getDimensionsByCategory(categoryId: string): Dimension[] {
  if (categoryId === 'mbti') return MBTI_DIMENSIONS
  if (categoryId === 'eq') return EQ_DIMENSIONS
  if (categoryId === 'career') return CAREER_DIMENSIONS
  return []
}
