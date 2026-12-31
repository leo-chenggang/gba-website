import { NextRequest } from 'next/server'
import { cookies } from 'next/headers'
import crypto from 'crypto'
import prisma from '@/lib/prisma'
import { detectCircuitBreak, detectQuizTriggers, detectDdi } from '@/lib/guardrail/ddi-checker'
import { retrieveChunks } from '@/lib/rag/retriever'
import { buildSystemPrompt, buildUserMessage } from '@/lib/rag/prompts'
import { checkRateLimit } from '@/lib/rate-limit'
import { getOrgByCode } from '@/lib/org-theme'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const LLM_API_BASE = (process.env.LLM_API_BASE || '').replace(/\/$/, '')
const LLM_API_KEY = process.env.LLM_API_KEY || ''
const LLM_MODEL_PATIENT = process.env.LLM_MODEL_PATIENT || ''
const LLM_MODEL_DOCTOR = process.env.LLM_MODEL_DOCTOR || ''

const SSE_HEADERS = {
  'Content-Type': 'text/event-stream; charset=utf-8',
  'Cache-Control': 'no-cache, no-transform',
  Connection: 'keep-alive',
  'X-Accel-Buffering': 'no',
}

function sse(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
}

// 异步审计日志（存 SHA-256 不存明文，失败不阻断）
async function writeAudit(p: {
  requestId: string
  mode: string
  query: string
  orgCode: string | null
  triageLevel: string
  triggeredRules: string[]
  matchedChunks: string[] | null
  modelName: string | null
  latencyMs: number
  firstTokenMs: number
}) {
  try {
    await prisma.aiAuditLog.create({
      data: {
        ticketNo: null,
        orgCode: p.orgCode,
        mode: p.mode,
        userQueryHash: crypto.createHash('sha256').update(p.query).digest('hex'),
        matchedChunks: p.matchedChunks?.length ? JSON.stringify(p.matchedChunks) : null,
        triggeredRules: p.triggeredRules.length ? JSON.stringify(p.triggeredRules) : null,
        modelName: p.modelName,
        latencyMs: p.latencyMs,
        firstTokenMs: p.firstTokenMs,
        triageLevel: p.triageLevel,
      },
    })
  } catch (e) {
    console.warn('[ai-chat] audit log failed:', e)
  }
}

// OpenAI 兼容流式调用（8s 首字超时 → 触发降级）
async function callLLM(
  sys: string,
  user: string,
  model: string,
  onDelta: (text: string) => void
): Promise<{ ok: boolean; error?: string }> {
  if (!LLM_API_BASE || !LLM_API_KEY || !model) return { ok: false, error: 'LLM_NOT_CONFIGURED' }
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)
  try {
    const res = await fetch(`${LLM_API_BASE}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${LLM_API_KEY}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: sys },
          { role: 'user', content: user },
        ],
        stream: true,
        temperature: 0.4,
      }),
      signal: controller.signal,
    })
    if (!res.ok || !res.body) return { ok: false, error: `HTTP_${res.status}` }
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    let firstDelta = false
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''
      for (const line of lines) {
        const t = line.trim()
        if (!t.startsWith('data:')) continue
        const payload = t.slice(5).trim()
        if (payload === '[DONE]') {
          clearTimeout(timeout)
          return { ok: true }
        }
        try {
          const json = JSON.parse(payload)
          const delta = json.choices?.[0]?.delta?.content || ''
          if (delta) {
            if (!firstDelta) {
              firstDelta = true
              clearTimeout(timeout) // 首字已到，清除首字超时（后续流式不受 8s 限制）
            }
            onDelta(delta)
          }
        } catch {
          /* 忽略非 JSON 行 */
        }
      }
    }
    clearTimeout(timeout)
    return { ok: true }
  } catch (e) {
    clearTimeout(timeout)
    return { ok: false, error: String(e) }
  }
}

export async function POST(req: NextRequest): Promise<Response> {
  const requestId = crypto.randomUUID()
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown'

  // 解析 body（手动校验，零依赖）
  let body: { mode?: string; query?: string; drugFamilyId?: number; skuId?: number }
  try {
    body = await req.json()
  } catch {
    return new Response(sse('error', { code: 'BAD_REQUEST', message: '请求格式错误' }), { status: 400, headers: SSE_HEADERS })
  }
  const mode = body?.mode === 'doctor' ? 'doctor' : 'patient'
  const query = String(body?.query || '').trim()
  const drugFamilyId = body?.drugFamilyId ? Number(body.drugFamilyId) : undefined
  const skuId = body?.skuId ? Number(body.skuId) : undefined
  if (!query || query.length > 2000) {
    return new Response(sse('error', { code: 'BAD_REQUEST', message: '问题不能为空或过长' }), { status: 400, headers: SSE_HEADERS })
  }

  // 1. 速率限制（IP 维度：patient 15/分钟，doctor 30/分钟）
  const rl = checkRateLimit(`ai-chat:${mode}:${ip}`, mode === 'doctor' ? 30 : 15, 60)
  if (!rl.allowed) {
    return new Response(sse('error', { code: 'RATE_LIMIT', message: '请求过于频繁，请稍后再试', retryAfterSec: rl.retryAfterSec }), { headers: SSE_HEADERS })
  }

  // 2. 通道鉴权：patient 必须绑定有效 org_code；doctor 免拦截
  let orgCode: string | null = null
  if (mode === 'patient') {
    const cookieStore = await cookies()
    const org = await getOrgByCode(cookieStore.get('org_code')?.value)
    if (!org) {
      return new Response(sse('error', { code: 'ORG_REQUIRED', message: '请先绑定机构管理码后再使用药学协作服务' }), { status: 403, headers: SSE_HEADERS })
    }
    orgCode = cookieStore.get('org_code')?.value ?? null
  }

  // 3. 前置确定性熔断（0ms，不调 LLM，直推 120/999）
  const circuitBreak = await detectCircuitBreak(query)
  if (circuitBreak) {
    await writeAudit({ requestId, mode, query, orgCode, triageLevel: 'L3', triggeredRules: [circuitBreak.ruleCode], matchedChunks: null, modelName: null, latencyMs: 0, firstTokenMs: 0 })
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode(sse('meta', { triageLevel: 'L3', mode, requestId })))
        controller.enqueue(encoder.encode(sse('circuit_break', { level: 'L3', ruleCode: circuitBreak.ruleCode, emergencyPhones: circuitBreak.emergencyPhones, message: circuitBreak.message })))
        controller.enqueue(encoder.encode(sse('done', { latencyMs: 0, firstTokenMs: 0 })))
        controller.close()
      },
    })
    return new Response(stream, { headers: SSE_HEADERS })
  }

  // 4. 主流水线：问卷触发 → RAG 检索 → LLM 流式（降级）→ DDI → 审计
  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      const t0 = Date.now()
      let firstTokenMs = 0
      const triggeredRules: string[] = []
      const matchedChunkIds: string[] = []
      let triageLevel = 'L1'

      controller.enqueue(encoder.encode(sse('meta', { triageLevel: 'L1', mode, requestId })))

      // 高危意图 → 5 项安全问卷
      const quiz = detectQuizTriggers(query)
      if (quiz && mode === 'patient') {
        controller.enqueue(encoder.encode(sse('quiz_required', { triggerTags: quiz.tags, reason: quiz.reason })))
      }

      // RAG 检索（双角色硬隔离）
      const chunks = await retrieveChunks({ query, targetRole: mode, drugFamilyId, skuId, limit: 6 })
      matchedChunkIds.push(...chunks.map((c) => c.id))
      controller.enqueue(encoder.encode(sse('citations', chunks.map((c) => ({ title: c.title, source: c.sourceCitation })))))

      // LLM 流式（未配置/超时 → 降级确定性 RAG 摘要）
      const modelName = mode === 'doctor' ? LLM_MODEL_DOCTOR : LLM_MODEL_PATIENT
      let fullText = ''
      const llmOk = await callLLM(buildSystemPrompt(mode), buildUserMessage(query, chunks), modelName, (text) => {
        if (!firstTokenMs) firstTokenMs = Date.now() - t0
        fullText += text
        controller.enqueue(encoder.encode(sse('delta', { text })))
      })

      if (!llmOk.ok) {
        // 降级：确定性 RAG 摘要（权威核验内容，不做"去医疗化"词库过滤，避免误伤疾病名/临床信息）
        const raw = chunks.map((c) => c.content).filter(Boolean).join('\n\n') || '暂未检索到相关核验知识，请转香港药剂师确认。'
        fullText = raw
        controller.enqueue(encoder.encode(sse('delta', { text: raw })))
        controller.enqueue(encoder.encode(sse('error', { code: 'LLM_FALLBACK', message: 'AI 服务暂不可用，已为您提供基于权威资料的确定性参考' })))
      }

      // DDI 转药剂师检测（命中则不推商品、升级 L2）
      const ddiHits = await detectDdi(query)
      if (ddiHits.length > 0) {
        triageLevel = 'L2'
        triggeredRules.push(...ddiHits.map((d) => d.ruleCode))
        controller.enqueue(encoder.encode(sse('triage', { level: 'L2', hits: ddiHits.map((d) => ({ ruleCode: d.ruleCode, riskLevel: d.riskLevel, message: d.warningMessage, suggestedAction: d.suggestedAction })) })))
      }

      // 审计日志
      const latencyMs = Date.now() - t0
      await writeAudit({ requestId, mode, query, orgCode, triageLevel, triggeredRules, matchedChunks: matchedChunkIds, modelName: llmOk.ok ? modelName : null, latencyMs, firstTokenMs })

      controller.enqueue(encoder.encode(sse('done', { latencyMs, firstTokenMs, suggestedFollowups: ['完成 5 项安全自检', '转香港药剂师确认'] })))
      controller.close()
    },
  })

  return new Response(stream, { headers: SSE_HEADERS })
}
