/**
 * 连接器健康快照的**展示逻辑**（纯函数）：相对时间。
 *
 * 时间戳来自宿主 `connector-health.json`（ISO 8601）；这里只负责「多久以前」，
 * 不做订阅、不读 IO，便于单测。
 */

/** 相对时间阈值（毫秒）。 */
const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/**
 * 把 ISO 时间格式化成「刚刚 / N 分钟前 / N 小时前 / N 天前 / YYYY-MM-DD」。
 * @param at - ISO 8601 时间；非法/空 ⇒ `''`。
 * @param now - 当前时间（毫秒；缺省 `Date.now()`，测试可注入）。
 * @returns 人话时间。
 */
export function formatAgo(at: string, now: number = Date.now()): string {
  const time = Date.parse(at)
  if (!Number.isFinite(time)) return ''
  const diff = Math.max(0, now - time)
  if (diff < MINUTE) return '刚刚'
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)} 分钟前`
  if (diff < DAY) return `${Math.floor(diff / HOUR)} 小时前`
  if (diff < 7 * DAY) return `${Math.floor(diff / DAY)} 天前`
  return new Date(time).toISOString().slice(0, 10)
}
