import dns from 'node:dns/promises'
import net from 'node:net'
import { AppError } from '@/lib/errors'

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number)
    const [a, b] = parts
    if (a === 0 || a === 10 || a === 127) return true
    if (a === 169 && b === 254) return true
    if (a === 172 && b >= 16 && b <= 31) return true
    if (a === 192 && b === 168) return true
    if (a === 100 && b >= 64 && b <= 127) return true // CGNAT
    return false
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase()
    if (lower === '::1' || lower === '::') return true
    if (lower.startsWith('fc') || lower.startsWith('fd')) return true // ULA
    if (lower.startsWith('fe80:')) return true // Link-local
    if (lower.startsWith('::ffff:')) {
      return isPrivateIp(lower.slice(7))
    }
    return false
  }
  return true
}

export async function safeFetch(
  inputUrl: string,
  options: {
    allowedHosts: ReadonlySet<string>
    maxBytes?: number
    timeoutMs?: number
    maxRedirects?: number
    headers?: Record<string, string>
  }
): Promise<{ buffer: Buffer; contentType: string; finalUrl: string }> {
  const { allowedHosts, maxBytes = 5 * 1024 * 1024, timeoutMs = 8000, maxRedirects = 3 } = options
  let currentUrl = inputUrl

  for (let hop = 0; hop <= maxRedirects; hop++) {
    let parsed: URL
    try {
      parsed = new URL(currentUrl)
    } catch {
      throw new AppError('SSRF_BLOCKED', '无效的 URL 地址', 400)
    }

    if (parsed.protocol !== 'https:') {
      throw new AppError('SSRF_BLOCKED', '仅允许 HTTPS 协议', 400)
    }
    if (!allowedHosts.has(parsed.hostname.toLowerCase())) {
      throw new AppError('SSRF_BLOCKED', '目标域名不在允许白名单内', 400)
    }

    const addresses = await dns.lookup(parsed.hostname, { all: true })
    if (addresses.length === 0 || addresses.some((a) => isPrivateIp(a.address))) {
      throw new AppError('SSRF_BLOCKED', '禁止访问内网或保留地址', 400)
    }

    const res = await fetch(parsed.toString(), {
      redirect: 'manual',
      signal: AbortSignal.timeout(timeoutMs),
      headers: options.headers,
    })

    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location')
      if (!loc || hop === maxRedirects) {
        throw new AppError('SSRF_BLOCKED', '重定向次数超限或目标无效', 400)
      }
      currentUrl = new URL(loc, parsed).toString()
      continue
    }

    if (!res.ok) {
      throw new AppError('UPSTREAM_TIMEOUT', '上游资源拉取失败', 502)
    }

    const reader = res.body?.getReader()
    if (!reader) {
      throw new AppError('UPSTREAM_TIMEOUT', '上游响应为空', 502)
    }

    const chunks: Uint8Array[] = []
    let total = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      total += value.byteLength
      if (total > maxBytes) {
        await reader.cancel()
        throw new AppError('PAYLOAD_TOO_LARGE', '上游文件体积超出安全上限', 413)
      }
      chunks.push(value)
    }

    return {
      buffer: Buffer.concat(chunks),
      contentType: res.headers.get('content-type') || 'application/octet-stream',
      finalUrl: parsed.toString(),
    }
  }

  throw new AppError('SSRF_BLOCKED', '重定向次数超限', 400)
}
