/**
 * **随包专家**（内置、不可删）：产品自己的起点专家。
 *
 * 与「专家 delta」（用户自建，落 `$DSH_HOME/office/presets/`）的区别：
 * 不落盘、不可编辑/删除，随包维护；目录里由 `office-catalog` 的默认条目指向它们。
 *
 * 为什么需要它：`通用办公助手` 这张卡曾指向内核 `standard` preset——那是**编码 agent**
 * （persona「You are a coding agent」、含 bash），与办公场景不符，而且选中后会话顶部只显示
 * 「标准模式」，用户看不出「选了专家」。这里用我们的办公基座注册一个**同名同义**的 preset。
 */

import type { ExpertDelta } from './delta.ts'

/** 随包专家 id（= preset id；不要与用户自建 delta 重名）。 */
export const GENERAL_OFFICE_ID = 'general-office'

/** 随包专家定义（delta 形态：人设/工具都用基座默认，技能不过滤）。 */
export const BUNDLED_EXPERTS: readonly ExpertDelta[] = Object.freeze([
  {
    id: GENERAL_OFFICE_ID,
    name: '通用办公助手',
    description: '默认专家：面向日常办公场景的通用 agent 组合（文档与表格、会议纪要、信息检索、日程与待办、交付物生成）。',
    persona: {},
    tools: {},
  },
])

/**
 * 该 id 是否是随包专家（用户不能新建/导入同名专家）。
 * @param id - 候选 id。
 * @returns 是随包专家时返回其名称。
 */
export function bundledExpertName(id: string): string | undefined {
  return BUNDLED_EXPERTS.find((expert) => expert.id === id)?.name
}
