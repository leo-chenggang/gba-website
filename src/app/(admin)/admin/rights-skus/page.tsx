'use client'

import { useEffect, useState } from 'react'
import ImageUploader from '@/components/ui/ImageUploader'

interface Family { id: number; hkBrandName: string; genericName: string }
interface Sku {
  id: number
  code: string
  drugFamilyId: number
  dosage: string | null
  period: string
  tier: string
  drugCount: string | null
  supplement: string | null
  otc: string | null
  hasEr1: boolean
  price: number
  b2bTag: string | null
  sortOrder: number
  isActive: boolean
  imageDisplayMode: string
  customCoverUrl: string | null
  customBannerUrl: string | null
  appendItemGallery: boolean
  collageItemOrder: string | null
  drugFamily?: { hkBrandName: string; genericName: string }
}

const PERIODS = ['2月', '3月', '12月']
const TIERS = ['基础', '基础+', '科技', '科技+', '升级', '升级+', '升级科技+']
const B2B_TAGS = ['', '高频获客', '中高端', '高净值']

const EMPTY = { code: '', drugFamilyId: 0, dosage: '', period: '3月', tier: '基础', drugCount: '', supplement: '', otc: '', hasEr1: false, price: 0, b2bTag: '', sortOrder: 0, imageDisplayMode: 'AUTO_COLLAGE', customCoverUrl: '', customBannerUrl: '', appendItemGallery: true, collageItemOrder: '' }

const FIELD = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy'
const LABEL = 'block text-xs font-medium text-gray-600 mb-1'

export default function RightsSkusPage() {
  const [list, setList] = useState<Sku[]>([])
  const [families, setFamilies] = useState<Family[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ ...EMPTY })
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<Sku | null>(null)
  const [editSaving, setEditSaving] = useState(false)
  const [filterFamily, setFilterFamily] = useState<number>(0)
  const [conflict, setConflict] = useState<{ conflictRules: { ruleCode: string; riskLevel: string; mechanism: string; suggestedAction?: string }[]; requireOverride: boolean; type: 'add' | 'edit' } | null>(null)
  const [overrideReason, setOverrideReason] = useState('')

  const load = async () => {
    const [skus, fams] = await Promise.all([
      fetch('/api/rights-skus').then((r) => r.json()),
      fetch('/api/drug-families').then((r) => r.json()),
    ])
    setList(skus); setFamilies(fams); setLoading(false)
  }
  useEffect(() => { load() }, [])

  const setF = (k: string, v: string | number | boolean) => setForm((f) => ({ ...f, [k]: v }))
  const setE = (k: string, v: string | number | boolean) => setEditForm((f) => f ? { ...f, [k]: v } : f)

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    try {
      const res = await fetch('/api/rights-skus', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const d = await res.json().catch(() => ({}))
      if (!res.ok) {
        alert(d.error || '添加失败')
      } else {
        setForm({ ...EMPTY }); load()
        if (d.conflictRules?.length) {
          alert(`已保存成功，但检测到 ${d.conflictRules.length} 条临床搭配冲突（已自动标记 ${d.ddiWarningLevel} 待复核）`)
        }
      }
    } catch { alert('网络错误') } finally { setSaving(false) }
  }

  const handleEditSave = async () => {
    if (!editForm) return; setEditSaving(true)
    try {
      const res = await fetch(`/api/rights-skus/${editForm.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(editForm) })
      const d = await res.json().catch(() => ({}))
      if (!res.ok) {
        alert(d.error || '保存失败')
      } else {
        setEditId(null); setEditForm(null); load()
        if (d.conflictRules?.length) {
          alert(`已保存成功，但检测到 ${d.conflictRules.length} 条临床搭配冲突（已自动标记 ${d.ddiWarningLevel} 待复核）`)
        }
      }
    } catch { alert('网络错误') } finally { setEditSaving(false) }
  }

  const handleClone = async (id: number) => {
    try {
      const res = await fetch(`/api/rights-skus/${id}/clone`, { method: 'POST' })
      if (!res.ok) { const d = await res.json().catch(() => ({})); alert(d.error || '克隆失败') }
      else load()
    } catch { alert('克隆失败') }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除该 SKU？')) return
    try {
      const res = await fetch(`/api/rights-skus/${id}`, { method: 'DELETE' })
      if (!res.ok) { const d = await res.json(); alert('删除失败：' + (d.error || res.status)) }
      else load()
    } catch { alert('删除失败') }
  }

  const forceSave = async () => {
    if (!conflict) return
    if (!overrideReason.trim()) return alert('请填写强制保存原因')
    const url = conflict.type === 'add' ? '/api/rights-skus' : `/api/rights-skus/${editForm?.id}`
    const body = conflict.type === 'add' ? { ...form, overrideReason } : { ...editForm, overrideReason }
    const res = await fetch(url, { method: conflict.type === 'add' ? 'POST' : 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    if (res.ok) {
      setConflict(null); setOverrideReason('')
      if (conflict.type === 'add') setForm({ ...EMPTY })
      else { setEditId(null); setEditForm(null) }
      load()
    } else {
      const d = await res.json().catch(() => ({}))
      alert(d.error || '强制保存失败')
    }
  }

  const displayList = filterFamily ? list.filter((s) => s.drugFamilyId === filterFamily) : list

  return (
    <div>
      <div className="mb-6 flex items-end justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">权益包 SKU 管理（组装表）</h2>
          <p className="text-sm text-gray-500 mt-1">共 {list.length} 款 SKU · 按药品家族组装</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500">筛选家族：</label>
          <select value={filterFamily} onChange={(e) => setFilterFamily(Number(e.target.value))} className={FIELD + ' !w-44'}>
            <option value={0}>全部家族</option>
            {families.map((f) => <option key={f.id} value={f.id}>{f.hkBrandName}</option>)}
          </select>
        </div>
      </div>

      {/* 添加表单 */}
      <form onSubmit={handleAdd} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">添加 SKU</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div><label className={LABEL}>SKU 编码 *</label><input required value={form.code} onChange={(e) => setF('code', e.target.value)} className={FIELD} placeholder="RIV-10-3M-BASIC" /></div>
          <div><label className={LABEL}>药品家族 *</label>
            <select required value={form.drugFamilyId} onChange={(e) => setF('drugFamilyId', Number(e.target.value))} className={FIELD}>
              <option value={0}>选择家族</option>
              {families.map((f) => <option key={f.id} value={f.id}>{f.hkBrandName}（{f.genericName}）</option>)}
            </select></div>
          <div><label className={LABEL}>剂量规格</label><input value={form.dosage} onChange={(e) => setF('dosage', e.target.value)} className={FIELD} placeholder="10mg" /></div>
          <div><label className={LABEL}>周期 *</label>
            <select value={form.period} onChange={(e) => setF('period', e.target.value)} className={FIELD}>{PERIODS.map((p) => <option key={p} value={p}>{p}</option>)}</select></div>
          <div><label className={LABEL}>层级 *</label>
            <select value={form.tier} onChange={(e) => setF('tier', e.target.value)} className={FIELD}>{TIERS.map((t) => <option key={t} value={t}>{t}包</option>)}</select></div>
          <div><label className={LABEL}>核心药品数量</label><input value={form.drugCount} onChange={(e) => setF('drugCount', e.target.value)} className={FIELD} placeholder="10mg×28片×3盒" /></div>
          <div><label className={LABEL}>膳食补充剂</label><input value={form.supplement} onChange={(e) => setF('supplement', e.target.value)} className={FIELD} placeholder="Activitae山楂果×12瓶" /></div>
          <div><label className={LABEL}>港版 OTC</label><input value={form.otc} onChange={(e) => setF('otc', e.target.value)} className={FIELD} placeholder="幸福伤风素12片×1盒" /></div>
          <div><label className={LABEL}>套装售价（RMB）*</label><input required type="number" min={0} value={form.price} onChange={(e) => setF('price', parseInt(e.target.value) || 0)} className={FIELD} /></div>
          <div><label className={LABEL}>B 端客群标签</label>
            <select value={form.b2bTag} onChange={(e) => setF('b2bTag', e.target.value)} className={FIELD}>{B2B_TAGS.map((t) => <option key={t} value={t}>{t || '—'}</option>)}</select></div>
          <div><label className={LABEL}>排序权重</label><input type="number" min={0} value={form.sortOrder} onChange={(e) => setF('sortOrder', parseInt(e.target.value) || 0)} className={FIELD} /></div>
          <div className="flex items-end"><label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer"><input type="checkbox" checked={form.hasEr1} onChange={(e) => setF('hasEr1', e.target.checked)} />含乐普 ER1 心口贴</label></div>
        </div>
        <button type="submit" disabled={saving} className="mt-4 px-5 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors disabled:opacity-60">{saving ? '添加中...' : '+ 添加'}</button>
      </form>

      {/* 列表 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? <div className="text-center py-12 text-gray-400 text-sm">加载中...</div> : displayList.length === 0 ? (
          <div className="text-center py-16 text-gray-400"><p className="text-4xl mb-3">📦</p><p className="text-sm">暂无 SKU</p></div>
        ) : (
          <div className="divide-y divide-gray-50">
            {displayList.map((s) => editId === s.id && editForm ? (
              <div key={s.id} className="p-5 bg-blue-50/40">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                  <div><label className={LABEL}>SKU 编码</label><input value={editForm.code} onChange={(e) => setE('code', e.target.value)} className={FIELD} /></div>
                  <div><label className={LABEL}>药品家族</label><select value={editForm.drugFamilyId} onChange={(e) => setE('drugFamilyId', Number(e.target.value))} className={FIELD}>{families.map((f) => <option key={f.id} value={f.id}>{f.hkBrandName}</option>)}</select></div>
                  <div><label className={LABEL}>剂量规格</label><input value={editForm.dosage || ''} onChange={(e) => setE('dosage', e.target.value)} className={FIELD} /></div>
                  <div><label className={LABEL}>周期</label><select value={editForm.period} onChange={(e) => setE('period', e.target.value)} className={FIELD}>{PERIODS.map((p) => <option key={p} value={p}>{p}</option>)}</select></div>
                  <div><label className={LABEL}>层级</label><select value={editForm.tier} onChange={(e) => setE('tier', e.target.value)} className={FIELD}>{TIERS.map((t) => <option key={t} value={t}>{t}包</option>)}</select></div>
                  <div><label className={LABEL}>核心药品数量</label><input value={editForm.drugCount || ''} onChange={(e) => setE('drugCount', e.target.value)} className={FIELD} /></div>
                  <div><label className={LABEL}>膳食补充剂</label><input value={editForm.supplement || ''} onChange={(e) => setE('supplement', e.target.value)} className={FIELD} /></div>
                  <div><label className={LABEL}>港版 OTC</label><input value={editForm.otc || ''} onChange={(e) => setE('otc', e.target.value)} className={FIELD} /></div>
                  <div><label className={LABEL}>套装售价</label><input type="number" min={0} value={editForm.price} onChange={(e) => setE('price', parseInt(e.target.value) || 0)} className={FIELD} /></div>
                  <div><label className={LABEL}>B 端标签</label><select value={editForm.b2bTag || ''} onChange={(e) => setE('b2bTag', e.target.value)} className={FIELD}>{B2B_TAGS.map((t) => <option key={t} value={t}>{t || '—'}</option>)}</select></div>
                  <div><label className={LABEL}>排序</label><input type="number" min={0} value={editForm.sortOrder} onChange={(e) => setE('sortOrder', parseInt(e.target.value) || 0)} className={FIELD} /></div>
                  <div className="flex items-end gap-4">
                    <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer"><input type="checkbox" checked={editForm.hasEr1} onChange={(e) => setE('hasEr1', e.target.checked)} />含 ER1</label>
                    <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer"><input type="checkbox" checked={editForm.isActive} onChange={(e) => setE('isActive', e.target.checked)} />显示</label>
                  </div>
                </div>
                {/* 视觉展示与图片配置 */}
                <div className="border-t border-blue-100 pt-3 mt-1">
                  <p className="text-xs font-semibold text-brand-navy mb-2">视觉展示与图片配置</p>
                  <div className="flex gap-4 mb-3">
                    <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                      <input type="radio" name="imgMode" checked={editForm.imageDisplayMode !== 'CUSTOM_OVERRIDE'} onChange={() => setE('imageDisplayMode', 'AUTO_COLLAGE')} />
                      自动关联单品图片（默认推荐）
                    </label>
                    <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                      <input type="radio" name="imgMode" checked={editForm.imageDisplayMode === 'CUSTOM_OVERRIDE'} onChange={() => setE('imageDisplayMode', 'CUSTOM_OVERRIDE')} />
                      上传独立主图
                    </label>
                  </div>
                  {editForm.imageDisplayMode === 'CUSTOM_OVERRIDE' ? (
                    <div className="space-y-3">
                      <ImageUploader value={editForm.customCoverUrl || ''} onChange={(url) => setE('customCoverUrl', url)} folder="rights-skus" label="权益包列表封面图（1:1 必填）" aspectRatio="1:1" />
                      <ImageUploader value={editForm.customBannerUrl || ''} onChange={(url) => setE('customBannerUrl', url)} folder="rights-skus" label="详情页首帧横幅图（选填）" aspectRatio="16:9" />
                      <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                        <input type="checkbox" checked={editForm.appendItemGallery} onChange={(e) => setE('appendItemGallery', e.target.checked)} />
                        详情页画廊自动追加所有关联单品实盒图
                      </label>
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400">自动继承包内处方药 / 器械 / 膳食补充剂 / OTC 的单品主图，按数量动态拼图（1/2/3/4+ 构图）。</p>
                  )}
                </div>
                <div className="flex gap-3">
                  <button onClick={handleEditSave} disabled={editSaving} className="px-5 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors disabled:opacity-60">{editSaving ? '保存中...' : '保存'}</button>
                  <button onClick={() => { setEditId(null); setEditForm(null) }} className="px-5 py-2 bg-gray-100 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-200 transition-colors">取消</button>
                </div>
              </div>
            ) : (
              <div key={s.id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-gray-800">{s.drugFamily?.hkBrandName || `#${s.drugFamilyId}`}</span>
                    {s.dosage && <span className="text-xs text-gray-500">{s.dosage}</span>}
                    <span className="text-xs text-gray-500">{s.period}</span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-clinical-navy/10 text-clinical-navy">{s.tier}包</span>
                    {s.hasEr1 && <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-clinical-teal/10 text-clinical-teal">ER1</span>}
                    {s.b2bTag && <span className="text-xs text-gray-400">· {s.b2bTag}</span>}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5 truncate">{[s.drugCount, s.supplement, s.otc].filter(Boolean).join(' · ') || '—'}</p>
                </div>
                <div className="text-sm font-bold text-clinical-teal w-20 text-right flex-shrink-0">¥{s.price.toLocaleString()}</div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={() => { setEditId(s.id); setEditForm({ ...s }) }} className="px-3 py-1.5 text-xs font-medium text-brand-navy border border-brand-navy/20 rounded-lg hover:bg-brand-navy/5 transition-colors">编辑</button>
                  <button onClick={() => handleClone(s.id)} className="px-3 py-1.5 text-xs font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">克隆</button>
                  <button onClick={() => handleDelete(s.id)} className="px-3 py-1.5 text-xs font-medium text-red-500 border border-red-200 rounded-lg hover:bg-red-50 transition-colors">删除</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 高危临床冲突拦截弹窗 */}
      {conflict && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setConflict(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">⚠️</span>
              <h3 className="text-lg font-bold text-red-600">高危临床冲突拦截</h3>
            </div>
            <p className="text-sm text-gray-500 mb-4">检测到以下联用风险，默认禁止保存上架</p>
            <div className="space-y-3">
              {conflict.conflictRules.map((r, i) => (
                <div key={i} className="border border-red-100 rounded-xl p-3 bg-red-50/50">
                  <p className="font-mono text-xs font-bold text-red-600">{r.ruleCode} · {r.riskLevel}</p>
                  {r.mechanism && <p className="text-sm text-gray-700 mt-1">{r.mechanism}</p>}
                  {r.suggestedAction && <p className="text-xs text-amber-700 mt-1">替代建议：{r.suggestedAction}</p>}
                </div>
              ))}
            </div>
            {conflict.requireOverride && (
              <div className="mt-4 space-y-2">
                <p className="text-xs text-gray-500">仅高级管理员可强制保存（以待审草稿落库，不对外上架）</p>
                <input value={overrideReason} onChange={(e) => setOverrideReason(e.target.value)} placeholder="填写强制保存原因" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-200" />
                <button onClick={forceSave} className="w-full py-2.5 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 transition-colors">强制以待审草稿保存</button>
              </div>
            )}
            <button onClick={() => setConflict(null)} className="mt-3 w-full py-2.5 bg-gray-100 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-200 transition-colors">取消</button>
          </div>
        </div>
      )}
    </div>
  )
}
