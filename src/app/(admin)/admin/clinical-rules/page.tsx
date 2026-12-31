'use client'

import { useEffect, useState, useCallback } from 'react'
import { Plus, Trash2, ShieldAlert, FlaskConical } from 'lucide-react'

// ════════════════════════════════════════════════════════════════
// LC-ONE V4.0 临床规则与三色合规词库管理（src/app/(admin)/admin/clinical-rules/page.tsx）
// DDI 规则 CRUD + 词库 CRUD + 沙箱试跑器（实时高亮命中规则）
// ════════════════════════════════════════════════════════════════

const inputCls = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy/20'

interface DdiRule {
  id: string
  ruleCode: string
  riskLevel: string
  ruleType: string
  drugKeywordA: string
  ingredientKeywordB: string
  clinicalMechanism: string
  warningMessage: string
  suggestedAction?: string | null
  action: string
  sourceRef?: string | null
  reviewStatus: string
  isActive: boolean
}

interface Lexicon {
  id: string
  channel: string
  riskLevel: string
  triggerPattern: string
  replacementText?: string | null
  handlingAction: string
  isActive: boolean
}

export default function ClinicalRulesAdminPage() {
  const [tab, setTab] = useState<'ddi' | 'lexicon'>('ddi')
  const [ddi, setDdi] = useState<DdiRule[]>([])
  const [lexicon, setLexicon] = useState<Lexicon[]>([])
  const [editId, setEditId] = useState<string | null>(null)
  const [edit, setEdit] = useState<Record<string, string | boolean>>({})
  const [sandbox, setSandbox] = useState('')
  const [sandboxResult, setSandboxResult] = useState<{ overallRisk?: string; hits?: { ruleCode?: string; riskLevel?: string; mechanism?: string }[] } | null>(null)

  const load = useCallback(async () => {
    const [d, l] = await Promise.all([
      fetch('/api/admin/clinical-rules?type=ddi', { cache: 'no-store' }).then((r) => r.json()),
      fetch('/api/admin/clinical-rules?type=lexicon', { cache: 'no-store' }).then((r) => r.json()),
    ])
    setDdi(d.items || [])
    setLexicon(l.items || [])
  }, [])

  useEffect(() => { load() }, [load])

  const save = async () => {
    const res = await fetch('/api/admin/clinical-rules', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: tab, id: editId, ...edit }),
    })
    const data = await res.json()
    if (res.ok) { setEditId(null); load() } else alert(data.error || '保存失败')
  }

  const del = async (id: string) => {
    if (!confirm('确认删除该规则？')) return
    await fetch(`/api/admin/clinical-rules?type=${tab}&id=${id}`, { method: 'DELETE' })
    load()
  }

  const toggle = async (id: string, current: boolean) => {
    await fetch('/api/admin/clinical-rules', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: tab, id, isActive: !current }) })
    load()
  }

  const runSandbox = async () => {
    if (!sandbox.trim()) return
    const res = await fetch('/api/doctor/ddi-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [sandbox] }),
    })
    setSandboxResult(await res.json())
  }

  const riskBadge = (risk: string) =>
    risk === 'L3_RED' ? 'bg-red-50 text-red-700 border-red-200' : risk === 'L2_YELLOW' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">临床规则与三色合规词库</h2>
        <p className="text-sm text-gray-500 mt-1">DDI 红线规则 · 危急 12 词 · 三色合规词库（冻结锁双人复核）</p>
      </div>

      <div className="flex gap-2 mb-5">
        <button onClick={() => { setTab('ddi'); setEditId(null) }} className={`px-4 py-2 rounded-lg text-sm font-semibold ${tab === 'ddi' ? 'bg-brand-navy text-white' : 'bg-gray-100 text-gray-600'}`}>DDI 规则（{ddi.length}）</button>
        <button onClick={() => { setTab('lexicon'); setEditId(null) }} className={`px-4 py-2 rounded-lg text-sm font-semibold ${tab === 'lexicon' ? 'bg-brand-navy text-white' : 'bg-gray-100 text-gray-600'}`}>合规词库（{lexicon.length}）</button>
      </div>

      {/* 沙箱试跑器 */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2"><FlaskConical className="w-4 h-4 text-brand-navy" />规则沙箱试跑器</div>
        <div className="flex gap-2">
          <input className={inputCls} placeholder="输入一段测试话术（如：利伐沙班和山楂果能一起吃吗？）" value={sandbox} onChange={(e) => setSandbox(e.target.value)} />
          <button onClick={runSandbox} className="px-4 py-2 bg-brand-navy text-white text-sm rounded-lg shrink-0">试跑</button>
        </div>
        {sandboxResult && (
          <div className="mt-3">
            <p className="text-sm">整体风险：<span className="font-bold">{sandboxResult.overallRisk || 'LOW'}</span></p>
            {(sandboxResult.hits || []).map((h, i) => (
              <div key={i} className="mt-1 text-xs text-gray-600">
                <span className="font-mono font-semibold text-red-600">{h.ruleCode}</span> <span className={riskBadge(h.riskLevel || '')}>{h.riskLevel}</span> {h.mechanism}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 列表 */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100 text-left text-gray-600">
            <tr>
              <th className="px-4 py-3 font-semibold">{tab === 'ddi' ? '规则' : '触发词'}</th>
              <th className="px-4 py-3 font-semibold">风险</th>
              <th className="px-4 py-3 font-semibold">{tab === 'ddi' ? '动作' : '处理'}</th>
              <th className="px-4 py-3 font-semibold">状态</th>
              <th className="px-4 py-3 font-semibold text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {(tab === 'ddi' ? ddi : lexicon).map((r: any) => editId === r.id ? (
              <tr key={r.id}><td colSpan={5} className="p-4 bg-blue-50/30">
                {tab === 'ddi' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input className={inputCls} placeholder="ruleCode" value={String(edit.ruleCode ?? r.ruleCode)} onChange={(e) => setEdit({ ...edit, ruleCode: e.target.value })} />
                    <select className={inputCls} value={String(edit.riskLevel ?? r.riskLevel)} onChange={(e) => setEdit({ ...edit, riskLevel: e.target.value })}>
                      <option value="L3_RED">L3_RED</option><option value="L2_YELLOW">L2_YELLOW</option>
                    </select>
                    <select className={inputCls} value={String(edit.action ?? r.action)} onChange={(e) => setEdit({ ...edit, action: e.target.value })}>
                      <option value="emergency_circuit_break">emergency_circuit_break</option>
                      <option value="alert_pharmacist">alert_pharmacist</option>
                      <option value="block_bundle">block_bundle</option>
                    </select>
                    <input className={inputCls} placeholder="drugKeywordA（竖线分隔）" value={String(edit.drugKeywordA ?? r.drugKeywordA)} onChange={(e) => setEdit({ ...edit, drugKeywordA: e.target.value })} />
                    <input className={inputCls} placeholder="ingredientKeywordB（竖线分隔）" value={String(edit.ingredientKeywordB ?? r.ingredientKeywordB)} onChange={(e) => setEdit({ ...edit, ingredientKeywordB: e.target.value })} />
                    <input className={inputCls} placeholder="warningMessage" value={String(edit.warningMessage ?? r.warningMessage)} onChange={(e) => setEdit({ ...edit, warningMessage: e.target.value })} />
                    <div className="md:col-span-2 flex gap-2">
                      <button onClick={save} className="px-4 py-2 bg-brand-navy text-white text-sm rounded-lg">保存</button>
                      <button onClick={() => setEditId(null)} className="px-4 py-2 bg-gray-100 text-gray-600 text-sm rounded-lg">取消</button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input className={inputCls} placeholder="triggerPattern" value={String(edit.triggerPattern ?? r.triggerPattern)} onChange={(e) => setEdit({ ...edit, triggerPattern: e.target.value })} />
                    <select className={inputCls} value={String(edit.riskLevel ?? r.riskLevel)} onChange={(e) => setEdit({ ...edit, riskLevel: e.target.value })}>
                      <option value="RED_L3">RED_L3</option><option value="YELLOW_L2">YELLOW_L2</option><option value="GREEN_L1">GREEN_L1</option>
                    </select>
                    <select className={inputCls} value={String(edit.handlingAction ?? r.handlingAction)} onChange={(e) => setEdit({ ...edit, handlingAction: e.target.value })}>
                      <option value="REPLACE">REPLACE</option><option value="MASK">MASK</option><option value="BLOCK_AND_REDIRECT">BLOCK_AND_REDIRECT</option><option value="EMERGENCY_120_999">EMERGENCY_120_999</option>
                    </select>
                    <input className={inputCls} placeholder="replacementText" value={String(edit.replacementText ?? r.replacementText ?? '')} onChange={(e) => setEdit({ ...edit, replacementText: e.target.value })} />
                    <div className="md:col-span-2 flex gap-2">
                      <button onClick={save} className="px-4 py-2 bg-brand-navy text-white text-sm rounded-lg">保存</button>
                      <button onClick={() => setEditId(null)} className="px-4 py-2 bg-gray-100 text-gray-600 text-sm rounded-lg">取消</button>
                    </div>
                  </div>
                )}
              </td></tr>
            ) : (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">
                  {tab === 'ddi' ? <span className="font-mono text-xs">{r.ruleCode}</span> : r.triggerPattern}
                </td>
                <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full border font-semibold ${riskBadge(r.riskLevel)}`}>{r.riskLevel}</span></td>
                <td className="px-4 py-3 text-xs text-gray-600">{tab === 'ddi' ? r.action : r.handlingAction}</td>
                <td className="px-4 py-3">
                  <button onClick={() => toggle(r.id, r.isActive)} className={`px-2.5 py-1 rounded-full text-xs font-medium ${r.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-500'}`}>{r.isActive ? '生效' : '停用'}</button>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => { setEditId(r.id); setEdit(r) }} className="text-brand-navy hover:underline text-xs">编辑</button>
                  <button onClick={() => del(r.id)} className="text-red-500 hover:underline text-xs">删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
