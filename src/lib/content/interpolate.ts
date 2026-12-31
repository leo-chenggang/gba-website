// ════════════════════════════════════════════════════════════════
// P2_07 CMS 安全插值（绝不使用 eval / new Function / 模板引擎编译用户输入）
// ════════════════════════════════════════════════════════════════

export type ContentVars = Record<string, string | number>

// 仅替换白名单内的 token；未提供的变量保留安全空串（不抛错、不注入）
export function interpolateContent(
  raw: string,
  vars: ContentVars,
  allowedPlaceholders: string[] = []
): string {
  return raw.replace(/\{\{([A-Z0-9_]+)\}\}/g, (_full, token: string) => {
    if (!allowedPlaceholders.includes(token)) {
      // 不在白名单内的 token 直接还原占位（防御性保留，不展开未知变量）
      return `{{${token}}}`
    }
    const v = vars[token]
    if (v === undefined || v === null) return ''
    return String(v)
  })
}
