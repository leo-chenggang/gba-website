'use client'

import { useEffect, useState, useCallback } from 'react'
import { Plus, Pencil, Trash2, Network } from 'lucide-react'

// 統一機構代碼管理（單一數據源）：機構名 + 機構代碼 + 白標配置（brandName/主輔色/allowedSkuIds）
// 機構代碼是全域轉介溯源的字典表，醫美中心/健康管理/聯繫我們均引用此表（只顯示 + 校驗，不管理）

interface ReferralPartner {
  id: number
  name: string
  code: string | null
  sortOrder: number
  isActive: boolean
  brandName?: string | null
  logoUrl?: string | null
  primaryColor?: string | null
  accentColor?: string | null
  allowedSkuIds?: string | null
}

const inputCls = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-aesthetics-rose'

// 十六进制 → 相对亮度 → 对比度（WCAG 4.5:1 校验）
function hexToRgb(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return null
  const n = parseInt(m[1], 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
function luminance(rgb: [number, number, number]): number {
  const f = (c: number) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2])
}
function contrast(a: string, b: string): number | null {
  const ra = hexToRgb(a)
  const rb = hexToRgb(b)
  if (!ra || !rb) return null
  const l1 = luminance(ra)
  const l2 = luminance(rb)
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1]
  return (hi + 0.05) / (lo + 0.05)
}

export default function ReferralCodesAdminPage() {
  const [rows, setRows] = useState<ReferralPartner[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', code: '', sortOrder: 0 })
  const [editId, setEditId] = useState<number | null>(null)
  const [edit, setEdit] = useState<Partial<ReferralPartner>>({})

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetch('/api/referral-partners?all=1', { cache: 'no-store' }).then((r) => r.json())
      setRows(data || [])
    } catch { /* 忽略加載錯誤 */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const add = async () => {
    if (!form.name.trim()) return alert('機構名為必填')
    if (!form.code.trim()) return alert('機構代碼為必填')
    const row = await fetch('/api/referral-partners', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) }).then((r) => r.json())
    if (row.error) return alert(row.error)
    setForm({ name: '', code: '', sortOrder: 0 }); load()
  }

  const saveEdit = async () => {
    const row = await fetch('/api/referral-partners', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editId, ...edit }) }).then((r) => r.json())
    if (row.error) return alert(row.error)
    setEditId(null); load()
  }

  const del = async (id: number) => {
    if (!confirm('確定刪除該機構？')) return
    await fetch(`/api/referral-partners?id=${id}`, { method: 'DELETE' })
    load()
  }

  const toggle = async (id: number, current: boolean) => {
    await fetch('/api/referral-partners', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, isActive: !current }) })
    load()
  }

  const previewPrimary = edit.primaryColor || '#0A2647'
  const previewAccent = edit.accentColor || '#C9A84C'
  const contrastRatio = contrast(previewPrimary, '#FFFFFF')

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">機構代碼管理</h2>
        <p className="text-sm text-gray-500 mt-1">統一機構代碼字典表 · 白標配置（聯名品牌 / 主輔色 / 可見商品池）</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex flex-wrap gap-3 bg-gray-50">
          <input className={`${inputCls} max-w-xs`} placeholder="機構名稱 *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className={`${inputCls} max-w-[180px] font-mono`} placeholder="機構代碼 *" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          <button onClick={add} className="inline-flex items-center justify-center gap-1 px-4 py-2 bg-aesthetics-rose text-white text-sm font-semibold rounded-lg hover:bg-[#8E4A59] shrink-0"><Plus className="w-4 h-4" />新增機構</button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-400 text-sm">加載中...</div>
        ) : rows.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-sm">
            <Network className="w-10 h-10 mx-auto mb-3 opacity-40" />
            暫無機構，請在上方新增
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-left text-gray-600">
                <th className="px-5 py-3 font-semibold">機構名稱</th><th className="px-5 py-3 font-semibold">機構代碼</th><th className="px-5 py-3 font-semibold">白標主題</th><th className="px-5 py-3 font-semibold">狀態</th><th className="px-5 py-3 font-semibold text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rows.map((r) => editId === r.id ? (
                <tr key={r.id}><td colSpan={5} className="p-4 bg-rose-50/40">
                  {/* 实时预览条 */}
                  <div className="mb-4 rounded-lg overflow-hidden border border-gray-200">
                    <div className="flex items-center justify-between px-4 py-2.5 text-white" style={{ backgroundColor: previewPrimary }}>
                      <span className="text-sm font-semibold">{(edit.brandName || edit.name || '機構品牌')} × 港壹医药学支持</span>
                      <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: previewAccent, color: '#0A2647' }}>专属服务</span>
                    </div>
                    <div className="px-4 py-2 text-xs text-gray-500 flex items-center gap-2">
                      <span className="inline-block w-3 h-3 rounded-full border border-gray-300" style={{ backgroundColor: previewPrimary }} />
                      主色 {previewPrimary}
                      {contrastRatio !== null && (
                        <span className={contrastRatio >= 4.5 ? 'text-emerald-600' : 'text-red-600'}>
                          · 白字对比度 {contrastRatio.toFixed(2)}:1 {contrastRatio >= 4.5 ? '✓ WCAG 达标' : '⚠ 低于 4.5:1（白字可能看不清）'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input className={inputCls} placeholder="機構名稱" value={edit.name || ''} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
                    <input className={`${inputCls} font-mono`} placeholder="機構代碼" value={edit.code || ''} onChange={(e) => setEdit({ ...edit, code: e.target.value })} />
                    <input className={inputCls} placeholder="聯名品牌名（如 友邦健康）" value={edit.brandName || ''} onChange={(e) => setEdit({ ...edit, brandName: e.target.value })} />
                    <input className={inputCls} placeholder="Logo URL（可選）" value={edit.logoUrl || ''} onChange={(e) => setEdit({ ...edit, logoUrl: e.target.value })} />
                    <div>
                      <label className="text-xs text-gray-500">主色 primaryColor</label>
                      <input className={inputCls} placeholder="#0A2647" value={edit.primaryColor || ''} onChange={(e) => setEdit({ ...edit, primaryColor: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500">輔色 accentColor</label>
                      <input className={inputCls} placeholder="#C9A84C" value={edit.accentColor || ''} onChange={(e) => setEdit({ ...edit, accentColor: e.target.value })} />
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-xs text-gray-500">可見商品池 allowedSkuIds（JSON 數組，空 = 全量可見，如 [1,3,5]）</label>
                      <input className={`${inputCls} font-mono`} placeholder='[1,3,5] 或留空' value={edit.allowedSkuIds || ''} onChange={(e) => setEdit({ ...edit, allowedSkuIds: e.target.value })} />
                    </div>
                    <div className="md:col-span-2 flex gap-2">
                      <button onClick={saveEdit} className="px-5 py-2 bg-aesthetics-rose text-white text-sm font-semibold rounded-lg">保存</button>
                      <button onClick={() => setEditId(null)} className="px-5 py-2 bg-gray-100 text-gray-600 text-sm rounded-lg">取消</button>
                    </div>
                  </div>
                </td></tr>
              ) : (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium text-gray-800">{r.brandName || r.name}</td>
                  <td className="px-5 py-3">{r.code ? <span className="font-mono text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">{r.code}</span> : '-'}</td>
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-block w-4 h-4 rounded-full border border-gray-300" style={{ backgroundColor: r.primaryColor || '#0A2647' }} />
                      <span className="inline-block w-4 h-4 rounded-full border border-gray-300" style={{ backgroundColor: r.accentColor || '#C9A84C' }} />
                      {r.allowedSkuIds ? <span className="text-xs text-gray-500">限定商品池</span> : <span className="text-xs text-gray-400">全量可见</span>}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <button onClick={() => toggle(r.id, r.isActive)} className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${r.isActive ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-200 text-gray-500 hover:bg-gray-300'}`}>{r.isActive ? '已啟用' : '已停用'}</button>
                  </td>
                  <td className="px-5 py-3 text-right space-x-2">
                    <button onClick={() => { setEditId(r.id); setEdit(r) }} className="p-1.5 text-aesthetics-rose hover:bg-rose-50 rounded"><Pencil className="w-4 h-4" /></button>
                    <button onClick={() => del(r.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
