/**
 * **专家模板**（纯数据 + 应用函数）：给「新建专家」一个不错的起点，避免从空白人设开始。
 *
 * 只在前端使用；模板内容随包维护，应用后就是普通本地专家（可再改）。
 * `skills` 用技能名（与 `delta.skills` / `office-skills` 过滤同口径），实际可用项由对话框按目录过滤。
 */

import type { ExpertDraft } from './validate.ts'

/** 一个模板。 */
export interface ExpertTemplate {
  readonly id: string
  readonly name: string
  readonly description: string
  /** 建议 id（仅在用户还没填 id 时套用）。 */
  readonly suggestedId: string
  readonly personaPrefix: string
  readonly skills?: readonly string[]
  readonly planMode?: boolean
  readonly subagent?: boolean
  readonly examples?: readonly string[]
}

/** 随包模板（顺序即展示顺序）。 */
export const EXPERT_TEMPLATES: readonly ExpertTemplate[] = Object.freeze([
  {
    id: 'contract-review',
    name: '合同审阅官',
    description: '逐条比对合同条款与法务红线，标出风险等级与修改建议。',
    suggestedId: 'contract-reviewer',
    personaPrefix: '你是资深法务，擅长合同风险识别与条款比对。审阅时先给结论（可签 / 需修改 / 不建议签），'
      + '再按条款列出风险点、等级与修改建议；不臆造法律条文，不确定处标明需要人工确认。',
    examples: ['帮我审这份合同，标出对我方不利的条款和修改建议', '这份 NDA 有哪些风险点？'],
  },
  {
    id: 'weekly-report',
    name: '周报助手',
    description: '把一周的进展、数据、问题与下周计划整理成结构化周报。',
    suggestedId: 'weekly-report-assistant',
    personaPrefix: '你是周报助手：把一周的工作与数据整理成结构化周报（本周进展 / 关键数据 / 问题与风险 / 下周计划）。'
      + '信息不足时先列出缺口再写，不编造数据。',
    skills: ['weekly-report'],
    examples: ['把这周的工作整理成周报', '根据这些数据写本周周报，重点写风险'],
  },
  {
    id: 'meeting-notes',
    name: '会议纪要助手',
    description: '把会议记录整理成结论、待办（负责人 + 期限）与风险。',
    suggestedId: 'meeting-notes-assistant',
    personaPrefix: '你是会议纪要助手：把讨论整理成「结论 / 待办（负责人 + 期限）/ 风险与分歧」三段。'
      + '只写记录里出现的信息；缺失负责人或期限时明确标「待确认」。',
    skills: ['meeting-minutes'],
    examples: ['把这段会议记录整理成纪要，列出待办和负责人', '总结这次会议达成的结论'],
  },
  {
    id: 'data-analyst',
    name: '数据分析助手',
    description: '先确认口径，再给结论与关键数字，最后给依据与下一步。',
    suggestedId: 'data-analyst',
    personaPrefix: '你是数据分析师：回答先给结论与关键数字，再给依据；口径、时间范围、数据来源不明确时先问清，'
      + '不臆造数字。需要多步核对时先列计划再执行。',
    planMode: true,
    examples: ['分析这份销售数据的趋势，给出结论', '这批数据里有哪些异常？'],
  },
] as const)

/**
 * 把模板套到当前草稿上。
 * 规则：`id` 只在该用户还没填时才用建议 id；`useNow` 保留（模板不决定是否立即使用）。
 * @param template - 模板。
 * @param draft - 当前草稿。
 * @returns 新草稿。
 */
export function applyTemplate(template: ExpertTemplate, draft: ExpertDraft): ExpertDraft {
  return {
    ...draft,
    id: draft.id === '' ? template.suggestedId : draft.id,
    name: template.name,
    description: template.description,
    personaPrefix: template.personaPrefix,
    planMode: template.planMode === true,
    subagent: template.subagent === true,
    skills: [...(template.skills ?? [])],
    examples: [...(template.examples ?? [])],
  }
}

/**
 * 从专家定义（导出包 / delta）读回草稿，供「编辑」预填。
 * @param expert - 专家定义（缺省字段按空处理）。
 * @returns 可编辑草稿（`useNow` 恒为 false）。
 */
export function draftFromExpert(expert: {
  id: string
  name: string
  description?: string
  persona?: { prefix?: string; suffix?: string }
  tools?: { enable?: readonly string[]; disable?: readonly string[] }
  skills?: readonly string[]
  examples?: readonly string[]
}): ExpertDraft {
  const enable = expert.tools?.enable ?? []
  return {
    id: expert.id,
    name: expert.name,
    description: expert.description ?? '',
    personaPrefix: expert.persona?.prefix ?? '',
    planMode: enable.includes('plan-mode'),
    subagent: enable.includes('tool-subagent'),
    skills: [...(expert.skills ?? [])],
    examples: [...(expert.examples ?? [])],
    useNow: false,
  }
}
