'use client'

import { useEffect, useState, useCallback } from 'react'
import { Plus, Pencil, Trash2, KeyRound, Network, ChevronDown, ChevronRight, Ban, CircleCheck } from 'lucide-react'

// ════════════════════════════════════════════════════════════════
// 機構代碼管理（統一入口 = PartnerOrganization + PartnerAccessCode）
// 單一數據源：新增/編輯/刪除機構 + 發碼(明文展示一次存哈希) + 停用 + 輪換
// 直接驅動機構碼准入彈窗(觸發 ACTIVE) + 三方聯名 + 白標換膚 + 轉介溯源
// ════════════════════════════════════════════════════════════════

interface Org {
  id: string
  slug: string
  displayName: string
  shortName: string
  brandName: string
  logoUrl: string | null
  primaryColor: string
  accentColor: string
  allowedSkuIds: string | null
  welcomeMessage: string | null
  supportPhone: string | null
  status: string
  coBrandEnabled: boolean
  coBrandRoleText: string | null
  _count: { accessCodes: number; deviceSessions: number }
}

interface Code {
  id: string
  codePrefix: string
  codeLast4: string
  codeType: string
  status: string
  maxActiveDevices: number
  usedCount: number
  expiresAt: string | null
  _count: { deviceSessions: number }
}

const inputCls = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy'
const EMPTY = { displayName: '', code: '', brandName: '', primaryColor: '#0A2647', accentColor: '#C9A84C', allowedSkuIds: '', supportPhone: '' }

function hexToRgb(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return null
  const n = parseInt(m[1], 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
function contrast(a: string, b: string): number | null {
  const ra = hexToRgb(a), rb = hexToRgb(b)
  if (!ra || !rb) return null
  const f = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4) }
  const l1 = 0.2126 * f(ra[0]) + 0.7152 * f(ra[1]) + 0.0722 * f(ra[2])
  const l2 = 0.2126 * f(rb[0]) + 0.7152 * f(rb[1]) + 0.0722 * f(rb[2])
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1]
  return (hi + 0.05) / (lo + 0.05)
}

export default function ReferralCodesAdminPage() {
  const [orgs, setOrgs] = useState<Org[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ ...EMPTY })
  const [editId, setEditId] = useState<string | null>(null)
  const [edit, setEdit] = useState<Partial<Org>>({})
  const [expanded, setExpanded] = useState<string | null>(null)
  const [codes, setCodes] = useState<Record<string, Code[]>>({})
  const [issued, setIssued] = useState<{ orgId: string; codes: string[] } | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const d = await fetch('/api/admin/partner-orgs', { cache: 'no-store' }).then((r) => r.json())
      setOrgs(d.data?.orgs || [])
    } catch { /* ignore */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const loadCodes = async (orgId: string) => {
    const d = await fetch(`/api/admin/partner-codes?orgId=${orgId}`, { cache: 'no-store' }).then((r) => r.json())
    setCodes((prev) => ({ ...prev, [orgId]: d.data?.codes || [] }))
  }

  const toggleExpand = (orgId: string) => {
    if (expanded === orgId) { setExpanded(null); return }
    setExpanded(orgId)
    loadCodes(orgId)
  }

  const addOrg = async () => {
    if (!form.displayName.trim()) return alert('機構名為必填')
    const r = await fetch('/api/admin/partner-orgs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, initialCode: form.code || null }) }).then((x) => x.json())
    if (r.ok === false) return alert(r.error?.message || '新增失敗')
    if (r.data?.code) setIssued({ orgId: r.data.id, codes: [r.data.code] })
    setForm({ ...EMPTY }); load()
  }

  const saveEdit = async () => {
    const r = await fetch(`/api/admin/partner-orgs/${editId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(edit) }).then((x) => x.json())
    if (r.ok === false) return alert(r.error?.message || '保存失敗')
    setEditId(null); load()
  }

  const delOrg = async (id: string, name: string) => {
    if (!confirm(`確定刪除機構「${name}」？將級聯刪除其機構碼與設備會話`)) return
    await fetch(`/api/admin/partner-orgs/${id}`, { method: 'DELETE' })
    load()
  }

  const suspendOrg = async (id: string, name: string) => {
    if (!confirm(`確定停用機構「${name}」？將踢出所有活躍設備並停碼`)) return
    await fetch(`/api/admin/partner-orgs/${id}/suspend`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'SUSPENDED' }) })
    load()
  }

  const activateOrg = async (id: string) => {
    await fetch(`/api/admin/partner-orgs/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'ACTIVE' }) })
    load()
  }

  const issueTrial = async (orgId: string, ttlHours: 24 | 72 | 168) => {
    const r = await fetch(`/api/admin/partner-orgs/${orgId}/issue-trial`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ttlHours }) }).then((x) => x.json())
    if (r.ok === false) return alert(r.error?.message || '發碼失敗')
    setIssued({ orgId, codes: [r.data.code] })
    loadCodes(orgId); load()
  }

  const issueBatch = async (orgId: string) => {
    const count = Number(prompt('批量發碼數量（1-500）', '10'))
    if (!count || count < 1 || count > 500) return
    const r = await fetch(`/api/admin/partner-orgs/${orgId}/issue-batch`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ count }) }).then((x) => x.json())
    if (r.ok === false) return alert(r.error?.message || '發碼失敗')
    setIssued({ orgId, codes: r.data.codes })
    loadCodes(orgId); load()
  }

  const rotate = async (codeId: string) => {
    if (!confirm('輪換機構碼？新碼將立即生成（舊碼可選 72h 寬限）')) return
    const r = await fetch(`/api/admin/partner-codes/${codeId}/rotate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'immediate' }) }).then((x) => x.json())
    if (r.ok === false) return alert(r.error?.message || '輪換失敗')
    setIssued({ orgId: '', codes: [r.data.code] })
    if (expanded) loadCodes(expanded); load()
  }

  const downloadCsv = (orgId: string, codes: string[]) => {
    const csv = '机构码\n' + codes.map((c) => c).join('\n')
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `机构码_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    setIssued(null)
  }

  const statusBadge = (s: string) => {
    const map: Record<string, string> = { ACTIVE: 'bg-green-100 text-green-700', PENDING: 'bg-amber-100 text-amber-700', SUSPENDED: 'bg-gray-200 text-gray-500', TERMINATED: 'bg-red-100 text-red-700' }
    return <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${map[s] || 'bg-gray-100 text-gray-600'}`}>{s}</span>
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">機構代碼管理</h2>
        <p className="text-sm text-gray-500 mt-1">統一管理入口（機構組織 + 機構碼）· 新增/停用機構即驅動機構碼准入彈窗 · 發碼明文僅展示一次存哈希</p>
      </div>

      {/* 新增機構 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">新增機構</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input className={inputCls} placeholder="機構名稱 *" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
          <input className={`${inputCls} font-mono`} placeholder="機構碼（可選，如 HX123456）" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          <input className={inputCls} placeholder="聯名品牌名（可選）" value={form.brandName} onChange={(e) => setForm({ ...form, brandName: e.target.value })} />
          <input className={inputCls} placeholder="客服電話（可選）" value={form.supportPhone} onChange={(e) => setForm({ ...form, supportPhone: e.target.value })} />
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-500 whitespace-nowrap">主色</label>
            <input className={inputCls} value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-500 whitespace-nowrap">輔色</label>
            <input className={inputCls} value={form.accentColor} onChange={(e) => setForm({ ...form, accentColor: e.target.value })} />
          </div>
          <input className={inputCls} placeholder="可見商品池 allowedSkuIds（JSON，空=全量）" value={form.allowedSkuIds} onChange={(e) => setForm({ ...form, allowedSkuIds: e.target.value })} />
        </div>
        <button onClick={addOrg} className="mt-3 inline-flex items-center gap-1 px-4 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft shrink-0"><Plus className="w-4 h-4" />新增機構</button>
      </div>

      {/* 明文碼一次性展示 */}
      {issued && issued.codes.length > 0 && (
        <div className="mb-6 p-4 rounded-xl border border-amber-300 bg-amber-50">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-amber-800">⚠️ 明文機構碼（僅此一次，請立即複製/下載，刷新後不再顯示）</p>
            <button onClick={() => issued.orgId ? downloadCsv(issued.orgId, issued.codes) : setIssued(null)} className="px-3 py-1.5 text-xs font-medium bg-amber-600 text-white rounded-lg">下載 CSV</button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {issued.codes.map((c, i) => <code key={i} className="px-2 py-1 bg-white border border-amber-300 rounded font-mono text-sm">{c}</code>)}
          </div>
        </div>
      )}

      {/* 機構列表 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-400 text-sm">加載中...</div>
        ) : orgs.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-sm"><Network className="w-10 h-10 mx-auto mb-3 opacity-40" />暫無機構，請在上方新增</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-left text-gray-600">
                <th className="px-5 py-3 font-semibold">機構名稱</th><th className="px-5 py-3 font-semibold">白標主題</th><th className="px-5 py-3 font-semibold">狀態</th><th className="px-5 py-3 font-semibold">碼/設備</th><th className="px-5 py-3 font-semibold text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orgs.map((o) => (
                <FragmentRow key={o.id} org={o} />
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )

  function FragmentRow({ org }: { org: Org }) {
    const ratio = contrast(org.primaryColor, '#FFFFFF')
    return (
      <>
        <tr className="hover:bg-gray-50">
          <td className="px-5 py-3">
            <button onClick={() => toggleExpand(org.id)} className="flex items-center gap-1.5 font-medium text-gray-800 hover:text-brand-navy">
              {expanded === org.id ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              {org.brandName || org.displayName}
            </button>
            <div className="text-xs text-gray-400 mt-0.5">{org.displayName}{org.brandName ? `（${org.displayName}）` : ''}</div>
          </td>
          <td className="px-5 py-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-4 h-4 rounded-full border border-gray-300" style={{ backgroundColor: org.primaryColor }} />
              <span className="inline-block w-4 h-4 rounded-full border border-gray-300" style={{ backgroundColor: org.accentColor }} />
              <span className="text-xs text-gray-500">{org.allowedSkuIds ? '限定商品池' : '全量可見'}</span>
              {ratio !== null && (ratio < 4.5 ? <span className="text-xs text-red-600">⚠ 白字對比度 {ratio.toFixed(2)}:1</span> : <span className="text-xs text-emerald-600">✓ {ratio.toFixed(2)}:1</span>)}
            </span>
          </td>
          <td className="px-5 py-3">{statusBadge(org.status)}</td>
          <td className="px-5 py-3 text-xs text-gray-500">{org._count.accessCodes} 碼 / {org._count.deviceSessions} 設備</td>
          <td className="px-5 py-3 text-right space-x-1.5">
            {editId === org.id ? (
              <>
                <button onClick={saveEdit} className="px-3 py-1.5 text-xs font-medium text-white bg-brand-navy rounded-lg">保存</button>
                <button onClick={() => setEditId(null)} className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 rounded-lg">取消</button>
              </>
            ) : (
              <>
                <button onClick={() => { setEditId(org.id); setEdit(org) }} className="p-1.5 text-brand-navy hover:bg-blue-50 rounded" title="編輯"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => issueTrial(org.id, 24)} className="px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-300 rounded hover:bg-amber-50">发临时码</button>
                <button onClick={() => issueBatch(org.id)} className="px-2.5 py-1 text-xs font-medium text-emerald-700 border border-emerald-300 rounded hover:bg-emerald-50">批量发码</button>
                {org.status === 'ACTIVE' ? (
                  <button onClick={() => suspendOrg(org.id, org.displayName)} className="p-1.5 text-gray-500 hover:bg-gray-100 rounded" title="停用"><Ban className="w-4 h-4" /></button>
                ) : (
                  <button onClick={() => activateOrg(org.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded" title="啟用"><CircleCheck className="w-4 h-4" /></button>
                )}
                <button onClick={() => delOrg(org.id, org.displayName)} className="p-1.5 text-red-500 hover:bg-red-50 rounded" title="刪除"><Trash2 className="w-4 h-4" /></button>
              </>
            )}
          </td>
        </tr>

        {/* 行內編輯 */}
        {editId === org.id && (
          <tr><td colSpan={5} className="p-4 bg-blue-50/40">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input className={inputCls} placeholder="機構名稱" value={edit.displayName || ''} onChange={(e) => setEdit({ ...edit, displayName: e.target.value })} />
              <input className={inputCls} placeholder="聯名品牌名" value={edit.brandName || ''} onChange={(e) => setEdit({ ...edit, brandName: e.target.value })} />
              <input className={inputCls} placeholder="客服電話" value={edit.supportPhone || ''} onChange={(e) => setEdit({ ...edit, supportPhone: e.target.value })} />
              <input className={inputCls} placeholder="主色 #0A2647" value={edit.primaryColor || ''} onChange={(e) => setEdit({ ...edit, primaryColor: e.target.value })} />
              <input className={inputCls} placeholder="輔色 #C9A84C" value={edit.accentColor || ''} onChange={(e) => setEdit({ ...edit, accentColor: e.target.value })} />
              <input className={inputCls} placeholder="可見商品池 allowedSkuIds" value={edit.allowedSkuIds || ''} onChange={(e) => setEdit({ ...edit, allowedSkuIds: e.target.value })} />
            </div>
          </td></tr>
        )}

        {/* 展開機構碼列表 */}
        {expanded === org.id && (
          <tr><td colSpan={5} className="p-4 bg-gray-50">
            <div className="text-xs font-semibold text-gray-600 mb-2">機構碼列表（{codes[org.id]?.length || 0}）</div>
            {!codes[org.id] || codes[org.id].length === 0 ? (
              <div className="text-xs text-gray-400 py-3 text-center">暫無機構碼，點上方「發臨時體驗碼」或「批量發碼」</div>
            ) : (
              <div className="space-y-1.5">
                {codes[org.id].map((c) => (
                  <div key={c.id} className="flex items-center gap-3 text-xs">
                    <code className="font-mono bg-white border border-gray-200 px-2 py-0.5 rounded">{c.codePrefix}****{c.codeLast4}</code>
                    <span className="text-gray-500">{c.codeType}</span>
                    {statusBadge(c.status)}
                    <span className="text-gray-400">{c.usedCount}/{c.maxActiveDevices} 設備</span>
                    {c.expiresAt && <span className="text-gray-400">至 {new Date(c.expiresAt).toLocaleDateString('zh-HK')}</span>}
                    <button onClick={() => rotate(c.id)} className="ml-auto px-2 py-0.5 text-xs border border-gray-200 rounded hover:bg-gray-100">輪換</button>
                  </div>
                ))}
              </div>
            )}
          </td></tr>
        )}
      </>
    )
  }
}
