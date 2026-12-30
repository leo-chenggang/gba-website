import prisma from '@/lib/prisma'

// ════════════════════════════════════════════════════════════════
// LC-ONE V4.0 封闭权威 RAG 检索引擎（src/lib/rag/retriever.ts）
// Phase 1A：SQLite 加权关键词倒排打分（零外部依赖、亚 10ms）
// Phase 1B：仅替换本文件内部实现为混合检索（BM25 + pgvector），API 零改动
// ════════════════════════════════════════════════════════════════

export interface RetrieveParams {
  query: string
  targetRole: 'patient' | 'doctor'
  drugFamilyId?: number
  skuId?: number
  limit?: number
}

export interface RetrievedChunk {
  id: string
  category: string
  title: string
  content: string
  sourceCitation: string
  reviewStatus: string
  score: number
}

// 关键词分词：提取英文/数字词 + 中文连续片段（含中文药名、注册号）
function tokenize(text: string): string[] {
  const tokens = new Set<string>()
  // 英文/数字词（含 HK-51740、eGFR 等）
  for (const m of text.match(/[A-Za-z0-9][A-Za-z0-9\-./]{1,}/g) || []) tokens.add(m)
  // 中文连续片段（2-4 字滑动窗口，捕捉药名/症状）
  const cn = text.replace(/[^\u4e00-\u9fa5]+/g, '|').split('|').filter(Boolean)
  for (const seg of cn) {
    if (seg.length <= 4) {
      tokens.add(seg)
    } else {
      for (let i = 0; i + 1 < seg.length; i++) {
        tokens.add(seg.slice(i, i + 2))
      }
    }
  }
  return Array.from(tokens)
}

// category 权重：权益包切片（sku_overview）降权，避免在医学问答中抢占用法/身份切片
const CATEGORY_WEIGHT: Record<string, number> = {
  identity: 1.0,
  formulation: 1.0,
  indication: 1.0,
  usage: 1.2, // 规范用法类问法（怎么吃/随餐）提升
  safety_warning: 1.1,
  ddi_storage: 1.1,
  sku_overview: 0.45, // 权益包商品信息降权
}

// 加权打分：keywords 命中（2分）> content 命中（1分）> title 命中（1分）
function scoreChunk(terms: string[], keywords: string, content: string, title: string, category: string): number {
  let score = 0
  const kw = keywords.toLowerCase()
  const ct = content.toLowerCase()
  const ti = title.toLowerCase()
  for (const t of terms) {
    const lt = t.toLowerCase()
    if (kw.includes(lt)) score += 2
    if (ct.includes(lt)) score += 1
    if (ti.includes(lt)) score += 1
  }
  const weight = CATEGORY_WEIGHT[category] ?? 1.0
  return score * weight
}

// 封闭权威检索：双角色硬隔离 + 下架隐身
export async function retrieveChunks(params: RetrieveParams): Promise<RetrievedChunk[]> {
  const { query, targetRole, drugFamilyId, skuId, limit = 6 } = params
  const chunks = await prisma.knowledgeChunk.findMany({
    where: {
      isActive: true,
      targetRole: { in: [targetRole, 'both'] },
      ...(drugFamilyId !== undefined ? { drugFamilyId } : {}),
      ...(skuId !== undefined ? { skuId } : {}),
    },
  })

  const terms = tokenize(query)
  const scored = chunks
    .map((c) => ({
      id: c.id,
      category: c.category,
      title: c.title,
      content: c.content,
      sourceCitation: c.sourceCitation,
      reviewStatus: c.reviewStatus,
      score: scoreChunk(terms, c.keywords, c.content, c.title, c.category),
    }))
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score)

  return scored.slice(0, limit)
}
