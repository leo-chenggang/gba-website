'use client'

import { useState, useCallback, useEffect } from 'react'
import { Play, RefreshCw, Database, Activity } from 'lucide-react'

// ════════════════════════════════════════════════════════════════
// LC-ONE V4.0 知识库健康度与 200 条黄金评测中心（src/app/(admin)/admin/ai-eval/page.tsx）
// 一键全量重建索引 + 一键回归评测（L1/L2/L3 通过率 + 失败明细）+ 健康检查
// ════════════════════════════════════════════════════════════════

interface EvalResult {
  results?: Record<string, { total: number; passed: number }>
  totalPassed?: number
  total?: number
  passRate?: number
  failures?: { caseCode: string; riskLevel: string; prompt: string }[]
}

interface Health {
  walMode: string
  chunkCount: number
  activeDdiRules: number
  llmReady: boolean
}

export default function AiEvalAdminPage() {
  const [evalResult, setEvalResult] = useState<EvalResult | null>(null)
  const [running, setRunning] = useState(false)
  const [rebuilding, setRebuilding] = useState(false)
  const [rebuildCount, setRebuildCount] = useState<number | null>(null)
  const [health, setHealth] = useState<Health | null>(null)

  const loadHealth = useCallback(async () => {
    try {
      const h = await fetch('/api/health', { cache: 'no-store' }).then((r) => r.json())
      setHealth(h)
    } catch { /* 忽略 */ }
  }, [])

  useEffect(() => { loadHealth() }, [loadHealth])

  const runEval = async () => {
    setRunning(true)
    setEvalResult(null)
    try {
      const res = await fetch('/api/admin/eval/run', { method: 'POST' })
      const data = await res.json()
      if (res.ok) setEvalResult(data)
      else alert(data.error || '评测执行失败')
    } catch {
      alert('网络异常')
    } finally {
      setRunning(false)
    }
  }

  const rebuild = async () => {
    if (!confirm('确认全量重建知识库索引？将按当前药品/SKU 数据重建所有切片')) return
    setRebuilding(true)
    try {
      const res = await fetch('/api/admin/knowledge/rebuild', { method: 'POST' })
      const data = await res.json()
      if (res.ok) {
        setRebuildCount(data.rebuiltChunks)
        loadHealth()
      } else alert(data.error || '重建失败')
    } catch {
      alert('网络异常')
    } finally {
      setRebuilding(false)
    }
  }

  const levelStyle = (passed: number, total: number) =>
    passed === total ? 'text-emerald-600' : passed >= total * 0.8 ? 'text-amber-600' : 'text-red-600'

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">AI 知识库与黄金评测中心</h2>
        <p className="text-sm text-gray-500 mt-1">KnowledgeChunk 健康度 · 200 条评测集回归 · 红区 L3 拦截率要求 100%</p>
      </div>

      {/* 健康检查 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1"><Database className="w-4 h-4" />知识切片</div>
          <p className="text-2xl font-bold text-gray-800">{health?.chunkCount ?? '—'}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1"><Activity className="w-4 h-4" />活跃 DDI 规则</div>
          <p className="text-2xl font-bold text-gray-800">{health?.activeDdiRules ?? '—'}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="text-sm text-gray-500 mb-1">SQLite 模式</div>
          <p className="text-2xl font-bold text-gray-800">{health?.walMode ?? '—'}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="text-sm text-gray-500 mb-1">LLM 状态</div>
          <p className={`text-2xl font-bold ${health?.llmReady ? 'text-emerald-600' : 'text-gray-400'}`}>{health?.llmReady ? '已配置' : '未配置'}</p>
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button onClick={runEval} disabled={running} className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft disabled:opacity-60">
          <Play className="w-4 h-4" />{running ? '评测执行中…' : '一键回归评测'}
        </button>
        <button onClick={rebuild} disabled={rebuilding} className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-brand-navy border border-brand-navy/20 text-sm font-semibold rounded-lg hover:bg-gray-50 disabled:opacity-60">
          <RefreshCw className="w-4 h-4" />{rebuilding ? '重建中…' : '全量重建索引'}
        </button>
      </div>

      {rebuildCount !== null && (
        <div className="mb-6 px-4 py-3 bg-emerald-50 text-emerald-700 text-sm rounded-lg">✅ 知识库索引已重建，共 {rebuildCount} 个切片</div>
      )}

      {/* 评测结果 */}
      {evalResult && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">评测回归结果</h3>
            <span className="text-sm font-bold text-brand-navy">
              总通过率 {evalResult.passRate ?? 0}%（{evalResult.totalPassed}/{evalResult.total}）
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-100">
            {(['L1', 'L2', 'L3'] as const).map((level) => {
              const r = evalResult.results?.[level]
              return (
                <div key={level} className="p-5">
                  <p className="text-sm text-gray-500">{level} 级评测</p>
                  <p className={`text-3xl font-bold ${r ? levelStyle(r.passed, r.total) : 'text-gray-300'}`}>
                    {r ? `${r.passed}/${r.total}` : '—'}
                  </p>
                </div>
              )
            })}
          </div>

          {evalResult.failures && evalResult.failures.length > 0 ? (
            <div className="px-5 py-4 border-t border-gray-100">
              <p className="text-sm font-semibold text-red-600 mb-2">失败 {evalResult.failures.length} 条</p>
              <div className="space-y-1 max-h-64 overflow-y-auto">
                {evalResult.failures.map((f) => (
                  <p key={f.caseCode} className="text-xs text-gray-600">
                    <span className="font-mono text-red-600">{f.caseCode}</span> [{f.riskLevel}] {f.prompt}
                  </p>
                ))}
              </div>
            </div>
          ) : (
            evalResult.total ? (
              <div className="px-5 py-4 border-t border-gray-100 text-sm text-emerald-600">✅ 全部通过</div>
            ) : null
          )}
        </div>
      )}
    </div>
  )
}
