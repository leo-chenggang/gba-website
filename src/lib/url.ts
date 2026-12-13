// 外部链接规范化工具
// 根因修复：后台填写 www.xxx.com（无协议）时，前端 <a href> 会被浏览器解析成相对路径，
// 拼到当前域名（https://当前域/www.xxx.com）。此函数统一补协议，对齐顶级 CMS 的 URL 规范化。

/**
 * 规范化外部链接：无协议自动补 https://
 * @param url 用户填写的原始链接
 * @returns 规范化后的完整 URL（空值返回空字符串）
 *
 * 处理规则：
 * 1. 空值/空白 → ''
 * 2. 已带协议（http:// https:// mailto: tel: 等）→ 原样返回
 * 3. 协议相对（//example.com）→ 补 https:
 * 4. 无协议（www.example.com / example.com）→ 补 https://
 */
export function normalizeUrl(url: string | null | undefined): string {
  if (!url) return ''
  const trimmed = url.trim()
  if (!trimmed) return ''

  // 已带协议（如 http:// https:// mailto: tel: ftp://）
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) return trimmed

  // 协议相对（//example.com）
  if (trimmed.startsWith('//')) return 'https:' + trimmed

  // 无协议（www.example.com / example.com）
  return 'https://' + trimmed
}
