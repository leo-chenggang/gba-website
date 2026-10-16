import { NextRequest, NextResponse } from 'next/server'
import * as fs from 'fs'
import * as path from 'path'
import prisma from '@/lib/prisma'

// ══════════════════════════════════════════
// Types
// ══════════════════════════════════════════
interface SearchProduct {
  id: string; name: string; price: number; source: string
  categories: string[]; in_stock: boolean; type: string
}
interface Bm25Stats {
  N: number; avgdl: number; doc_lengths: number[]
  terms: Record<string, { df: number; idf: number }>
  docs: string[]
}
interface SearchIndex {
  version: number; total_products: number
  vocabulary: string[]; idf: number[]
  vectors: number[][]
  bm25?: Bm25Stats
  onnx_vectors?: number[][]     // 384-dim ONNX embeddings
  onnx_query_embeddings?: Record<string, number[]>  // pre-computed query embeddings
  products: SearchProduct[]
}

// ══════════════════════════════════════════
// Index Cache
// ══════════════════════════════════════════
let _index: SearchIndex | null = null
function getIndex(): SearchIndex {
  if (_index) return _index
  _index = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'search_index.json'), 'utf-8'))
  return _index!
}

// ══════════════════════════════════════════
// Levenshtein (fuzzy matching)
// ══════════════════════════════════════════
function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))
  for (let i = 0; i <= m; i++) dp[i][0] = i
  for (let j = 0; j <= n; j++) dp[0][j] = j
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
  return dp[m][n]
}
function levenshteinSim(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length)
  return maxLen === 0 ? 1 : 1 - levenshtein(a.toLowerCase(), b.toLowerCase()) / maxLen
}

// ══════════════════════════════════════════
// Cross-language query expansion
// ══════════════════════════════════════════
const QUERY_EXPAND: Record<string, string> = {
  '減重': 'weight loss 減肥 wegovy mounjaro saxenda ozempic xenical orlistat',
  '減肥': 'weight loss 減重 wegovy mounjaro saxenda ozempic xenical orlistat',
  'weight loss': '減重 減肥 wegovy mounjaro saxenda',
  '止痛': 'pain relief panadol paracetamol voltaren ibuprofen diclofenac',
  'pain': '止痛 panadol paracetamol voltaren',
  '膽固醇': 'cholesterol statin atorvastatin rosuvastatin simvastatin ezetimibe',
  'cholesterol': '膽固醇 statin atorvastatin rosuvastatin simvastatin',
  '血壓': 'blood pressure hypertension amlodipine losartan', 'blood pressure': '血壓 hypertension amlodipine losartan',
  '糖尿病': 'diabetes blood sugar metformin insulin glipizide', 'diabetes': '糖尿病 metformin insulin glipizide',
  '生髮': 'hair loss minoxidil finasteride regaine propecia', 'hair loss': '生髮 minoxidil finasteride regaine',
  '濕疹': 'eczema dermatitis ezerra ceradan mustela', 'eczema': '濕疹 dermatitis ezerra ceradan',
  '胃': 'stomach gaviscon omeprazole pantoprazole acid reflux', 'stomach': '胃 gaviscon omeprazole acid reflux',
  '感冒': 'cold flu tamiflu xofluza fever', 'flu': '感冒 tamiflu xofluza influenza',
  '避孕': 'contraception birth control yasmin yaz', 'contraception': '避孕 yasmin yaz',
  '勃起': 'erectile viagra cialis sildenafil tadalafil', 'erectile': '勃起 viagra cialis sildenafil tadalafil',
  '過敏': 'allergy antihistamine cetirizine loratadine', 'allergy': '過敏 antihistamine cetirizine loratadine',
  '哮喘': 'asthma inhaler salbutamol', 'asthma': '哮喘 inhaler',
}
function expandQuery(q: string): string {
  const lower = q.toLowerCase().trim()
  const exps = [q]
  for (const [key, val] of Object.entries(QUERY_EXPAND)) {
    if (lower.includes(key)) exps.push(val)
  }
  return exps.join(' ')
}

// ══════════════════════════════════════════
// TF-IDF vectorization (char_wb)
// ══════════════════════════════════════════
function tokenizeCharWB(text: string, maxGram = 3): string[] {
  const tokens: string[] = []
  for (const word of text.toLowerCase().trim().split(/\s+/)) {
    const padded = ' ' + word + ' '
    for (let i = 0; i < padded.length; i++)
      for (let len = 1; len <= maxGram; len++)
        if (i + len <= padded.length) tokens.push(padded.slice(i, i + len))
  }
  return tokens
}
function vectorizeQuery(query: string, vocab: string[], idf: number[]): Float32Array {
  const n = vocab.length, vec = new Float32Array(n)
  if (!query.trim()) return vec
  const tf: Record<string, number> = {}
  for (const t of tokenizeCharWB(query)) tf[t] = (tf[t] || 0) + 1
  for (let i = 0; i < n; i++) {
    const f = tf[vocab[i]] || 0
    if (f > 0) vec[i] = Math.log(1 + f) * (idf[i] || 0)
  }
  let norm = 0
  for (let i = 0; i < n; i++) norm += vec[i] * vec[i]
  if (norm > 1e-8) for (let i = 0; i < n; i++) vec[i] /= Math.sqrt(norm)
  return vec
}
function cosineSim(a: Float32Array | number[], b: number[]): number {
  let dot = 0; const n = Math.min(a.length, b.length)
  for (let i = 0; i < n; i++) dot += a[i] * b[i]
  return dot
}

// ══════════════════════════════════════════
// BM25 scoring
// ══════════════════════════════════════════
function bm25Score(queryTerms: string[], docTokens: string[], docIdx: number, bm25: Bm25Stats): number {
  const k1 = 1.5, b = 0.75
  const dl = bm25.doc_lengths[docIdx] || 1
  let score = 0
  const termFreqs: Record<string, number> = {}
  for (const t of docTokens) termFreqs[t] = (termFreqs[t] || 0) + 1

  for (const qt of queryTerms) {
    const termInfo = bm25.terms[qt]
    if (!termInfo || termInfo.df < 2) continue
    const f = termFreqs[qt] || 0
    if (f === 0) continue
    const numerator = f * (k1 + 1)
    const denominator = f + k1 * (1 - b + b * dl / bm25.avgdl)
    score += termInfo.idf * numerator / denominator
  }
  return score
}

// ══════════════════════════════════════════
// Reciprocal Rank Fusion
// ══════════════════════════════════════════
function rrfFuse(rankings: number[][], k = 60): Map<number, number> {
  const scores = new Map<number, number>()
  for (const ranking of rankings) {
    for (let rank = 0; rank < ranking.length; rank++) {
      const docIdx = ranking[rank]
      scores.set(docIdx, (scores.get(docIdx) || 0) + 1 / (k + rank + 1))
    }
  }
  return scores
}

// ══════════════════════════════════════════
// Facet counting
// ══════════════════════════════════════════
function countFacets(productIndices: number[], index: SearchIndex) {
  const catCounts: Record<string, number> = {}
  for (const idx of productIndices) {
    for (const cat of index.products[idx].categories) {
      catCounts[cat] = (catCounts[cat] || 0) + 1
    }
  }
  const top = Object.entries(catCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([name, count]) => ({ name, count }))
  return top
}

// ══════════════════════════════════════════
// GET /api/products/search
// ══════════════════════════════════════════
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const rawQ = searchParams.get('q')?.trim() || ''
  const limit = Math.min(parseInt(searchParams.get('limit') || '15'), 50)
  const category = searchParams.get('category')?.trim() || ''
  const fuzzy = searchParams.get('fuzzy') !== '0'

  if (!rawQ) {
    return NextResponse.json({ results: [], total: 0, query: '', facets: [] })
  }

  const index = getIndex()
  const expandedQuery = expandQuery(rawQ)

  // ── 1. TF-IDF vector search ──
  const queryVec = vectorizeQuery(expandedQuery, index.vocabulary, index.idf)
  const tfidfScores: { idx: number; score: number }[] = []
  for (let i = 0; i < index.vectors.length; i++) {
    const sim = cosineSim(queryVec, index.vectors[i])
    if (sim > 0.02) tfidfScores.push({ idx: i, score: sim })
  }
  tfidfScores.sort((a, b) => b.score - a.score)

  // ── 2. BM25 keyword search ──
  const bm25 = index.bm25
  const queryTokens = rawQ.toLowerCase().split(/\s+/).filter(t => t.length >= 1)
  const bm25Scores: { idx: number; score: number }[] = []
  if (bm25 && queryTokens.length > 0) {
    for (let i = 0; i < index.products.length; i++) {
      const tokens = bm25.docs[i].split(/\s+/)
      const s = bm25Score(queryTokens, tokens, i, bm25)
      if (s > 0.01) bm25Scores.push({ idx: i, score: s })
    }
    bm25Scores.sort((a, b) => b.score - a.score)
  }

  // ── 3. Fuzzy Levenshtein ──
  const fuzzyScores: { idx: number; score: number }[] = []
  if (fuzzy && rawQ.length >= 3) {
    const candidates: number[] = []
    for (const s of tfidfScores.slice(0, 50)) candidates.push(s.idx)
    for (const s of bm25Scores.slice(0, 30)) candidates.push(s.idx)
    // deduplicate manually
    const uniqueCandidates: number[] = []
    for (const c of candidates) { if (!uniqueCandidates.includes(c)) uniqueCandidates.push(c) }
    
    const firstWord = rawQ.split(/\s+/)[0].toLowerCase()
    for (const idx of uniqueCandidates) {
      const nameSim = levenshteinSim(firstWord, index.products[idx].name)
      if (nameSim > 0.5) {
        fuzzyScores.push({ idx, score: nameSim })
      }
    }
    fuzzyScores.sort((a, b) => b.score - a.score)
  }

  // ── 4. ONNX semantic search (pre-computed query embeddings) ──
  const onnxScores: { idx: number; score: number }[] = []
  if (index.onnx_vectors && index.onnx_query_embeddings) {
    const queryLower = rawQ.toLowerCase()
    let onnxQueryVec: number[] | null = null
    
    // Exact match in pre-computed embeddings
    if (index.onnx_query_embeddings[queryLower]) {
      onnxQueryVec = index.onnx_query_embeddings[queryLower]
    } else {
      // Try individual words
      for (const word of queryLower.split(/\s+/)) {
        if (index.onnx_query_embeddings[word]) {
          onnxQueryVec = index.onnx_query_embeddings[word]
          break
        }
      }
    }
    
    if (onnxQueryVec) {
      for (let i = 0; i < index.onnx_vectors.length; i++) {
        const sim = cosineSim(onnxQueryVec, index.onnx_vectors[i])
        if (sim > 0.3) {
          onnxScores.push({ idx: i, score: sim })
        }
      }
      onnxScores.sort((a, b) => b.score - a.score)
    }
  }

  // ── 5. RRF Fusion (4-way: TF-IDF + BM25 + Fuzzy + ONNX) ──
  const fused = rrfFuse([
    tfidfScores.slice(0, 40).map(s => s.idx),
    bm25Scores.slice(0, 30).map(s => s.idx),
    fuzzyScores.slice(0, 20).map(s => s.idx),
    onnxScores.slice(0, 20).map(s => s.idx),
  ])

  // ── 5. Apply category filter & sort ──
  const combined: { idx: number; score: number }[] = []
  const fusedArr = Array.from(fused.entries())
  for (const [idx, score] of fusedArr) {
    if (category && !index.products[idx].categories.some(c => c.toLowerCase().includes(category.toLowerCase()))) continue
    combined.push({ idx, score })
  }
  combined.sort((a, b) => b.score - a.score)
  
  // 🔑 GBALS priority: move all GBALS products to the top, preserving their relative order
  const gbalsResults = combined.filter(c => index.products[c.idx].source === 'GBALS')
  const otherResults = combined.filter(c => index.products[c.idx].source !== 'GBALS')
  const prioritized = [...gbalsResults, ...otherResults]

  // ── 6. Top results ──
  const top = prioritized.slice(0, limit)
  const results = top.map(s => ({
    ...index.products[s.idx],
    score: Math.round(s.score * 10000) / 10000,
  }))

  // ── 6.5 DB 覆盖：后台编辑过的药名/图片/功能描述以数据库为准 ──
  const ids = results.map(r => parseInt(r.id)).filter(id => !isNaN(id))
  const dbMap = new Map<number, { name: string; imageUrl: string | null; description: string | null }>()
  if (ids.length > 0) {
    try {
      const dbProducts = await prisma.hkfcpProduct.findMany({
        where: { id: { in: ids } },
        select: { id: true, name: true, imageUrl: true, description: true },
      })
      for (const p of dbProducts) {
        dbMap.set(p.id, { name: p.name, imageUrl: p.imageUrl, description: p.description })
      }
    } catch (err) {
      console.error('[products/search] DB overlay failed:', err)
    }
  }
  const finalResults = results.map(r => {
    const db = dbMap.get(parseInt(r.id))
    return db
      ? { ...r, name: db.name, imageUrl: db.imageUrl, description: db.description }
      : { ...r, imageUrl: null, description: null }
  })

  // ── 7. Facets ──
  const allCandidates = combined.map(s => s.idx)
  const facets = countFacets(allCandidates, index)

  return NextResponse.json({
    results: finalResults,
    total: prioritized.length,
    query: rawQ,
    facets,
  })
}
