// ════════════════════════════════════════════════════════════════
// P2_07 CMS 写入校验器（XSS 拒绝 + 占位符白名单 + JSON 结构校验）
// ════════════════════════════════════════════════════════════════

// 输入层拒绝（Write-Time Reject）：命中即返 HTTP 400 UNSAFE_HTML_DETECTED
const XSS_PATTERNS: Array<{ name: string; re: RegExp }> = [
  { name: '<script', re: /<\s*script/i },
  { name: '</script', re: /<\/\s*script/i },
  { name: 'javascript:', re: /javascript\s*:/i },
  { name: 'vbscript:', re: /vbscript\s*:/i },
  { name: 'data:text/html', re: /data\s*:\s*text\/html/i },
  { name: 'on*=', re: /on\w+\s*=/i },
  { name: '<iframe', re: /<\s*iframe/i },
  { name: '<object', re: /<\s*object/i },
  { name: '<embed', re: /<\s*embed/i },
  { name: 'expression(', re: /expression\s*\(/i },
]

export interface UnsafeHtmlHit {
  name: string
}

export function detectUnsafeHtml(value: string): UnsafeHtmlHit | null {
  for (const p of XSS_PATTERNS) {
    if (p.re.test(value)) return { name: p.name }
  }
  return null
}

// 提取模板中所有 {{TOKEN}}
export function extractPlaceholders(value: string): string[] {
  const found = new Set<string>()
  const re = /\{\{([A-Z0-9_]+)\}\}/g
  let m: RegExpExecArray | null
  while ((m = re.exec(value)) !== null) {
    found.add(m[1])
  }
  return [...found]
}

export interface PlaceholderError {
  kind: 'NOT_ALLOWED' | 'REQUIRED_MISSING'
  token: string
}

// 双层校验：不允许的占位符 → 拒绝；缺失必填占位符 → 拒绝
export function validatePlaceholders(
  value: string,
  allowed: string[],
  required: string[]
): PlaceholderError | null {
  const found = extractPlaceholders(value)
  for (const token of found) {
    if (!allowed.includes(token)) return { kind: 'NOT_ALLOWED', token }
  }
  for (const token of required) {
    if (!found.includes(token)) return { kind: 'REQUIRED_MISSING', token }
  }
  return null
}

// 逗号分隔字符串 ↔ 数组
export function toPlaceholderArray(s: string): string[] {
  return s
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)
}
