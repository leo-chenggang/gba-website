import { NextResponse } from 'next/server'
import { checkAuth } from '@/lib/auth'
import { rebuildAllKnowledgeChunks } from '@/lib/rag/sync'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// POST /api/admin/knowledge/rebuild → 全量幂等重建 KnowledgeChunk 表（Admin）
export async function POST() {
  const ok = await checkAuth()
  if (!ok) return NextResponse.json({ error: '未授权' }, { status: 401 })
  const count = await rebuildAllKnowledgeChunks()
  return NextResponse.json({ ok: true, rebuiltChunks: count })
}
