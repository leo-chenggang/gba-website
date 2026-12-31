import { NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import { withRouteHandler } from '@/lib/api-handler'
import { checkRateLimit } from '@/lib/rate-limit'

// 多模态预审（07 §四）：上传化验单/处方/药盒照片 → 本地 VLM 识别提取关键信息
// 生产边界：VLM 需部署（本地 Ollama qwen2.5vl 或云端多模态 API），VLM_BASE 为空时降级提示转药剂师
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const VLM_BASE = (process.env.VLM_BASE || '').replace(/\/$/, '') // 默认留空 → 降级
const VLM_MODEL = process.env.VLM_MODEL || 'qwen2.5vl:7b'
const MAX_IMAGE_BYTES = 8 * 1024 * 1024 // 8MB

export const POST = withRouteHandler({
  auth: { mode: 'public' },
  handler: async ({ req }) => {
    const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown'
    const rl = checkRateLimit(`ai-chat:attachment:${ip}`, 10, 60)
    if (!rl.allowed) {
      return NextResponse.json({ error: '请求过于频繁，请稍后再试' }, { status: 429 })
    }

    const { imageUrl, prompt } = (await req.json()) as { imageUrl?: string; prompt?: string }
    if (!imageUrl) return NextResponse.json({ error: '缺少图片' }, { status: 400 })

    // 路径安全：仅允许 /uploads/ 下的文件，防路径遍历
    if (!imageUrl.startsWith('/uploads/') || imageUrl.includes('..')) {
      return NextResponse.json({ error: '非法图片路径' }, { status: 400 })
    }
    const filePath = path.join(process.cwd(), 'public', imageUrl)

    let base64: string
    try {
      const stat = await fs.stat(filePath)
      if (stat.size > MAX_IMAGE_BYTES) return NextResponse.json({ error: '图片过大' }, { status: 413 })
      base64 = (await fs.readFile(filePath)).toString('base64')
    } catch {
      return NextResponse.json({ error: '图片不存在' }, { status: 404 })
    }

    // VLM 未配置 → 降级（图片已上传，转药剂师人工核验）
    if (!VLM_BASE) {
      return NextResponse.json({
        text: '图片已上传。当前 AI 视觉识别暂不可用，请转香港药剂师人工核验。',
        degraded: true,
      })
    }

    try {
      const res = await fetch(`${VLM_BASE}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: VLM_MODEL,
          prompt: prompt || '请识别这张图片。若为化验单/处方/药盒，请提取关键信息（项目名称、数值、单位、参考范围、异常项、药品名、剂量），用简体中文简要列出。',
          images: [base64],
          stream: false,
        }),
        signal: AbortSignal.timeout(30000),
      })
      if (!res.ok) return NextResponse.json({ error: `VLM_${res.status}`, degraded: true }, { status: 502 })
      const d = await res.json()
      return NextResponse.json({ text: d.response || '未能识别图片内容' })
    } catch {
      return NextResponse.json({ error: '视觉识别服务超时', degraded: true }, { status: 504 })
    }
  },
})
