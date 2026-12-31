'use client'

import { useEffect, useState } from 'react'

interface RightPackage {
  id: number
  key: string
  type: string
  title: string
  titleEn: string | null
  fit: string | null
  services: string | null
  drugRx: string | null
  supplement: string | null
  tagline: string | null
  totalValue: string | null
  price: string | null
  discount: string | null
  device: string | null
  notes: string | null
  ageRange: string | null
  icon: string | null
  sortOrder: number
  isActive: boolean
}

const EMPTY_FORM = {
  key: '', type: 'disease', title: '', titleEn: '', fit: '', ageRange: '', icon: '',
  tagline: '', services: '', drugRx: '', supplement: '',
  totalValue: '', price: '', discount: '', device: '', notes: '',
  sortOrder: 0,
}

const FIELD = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy'
const LABEL = 'block text-xs font-medium text-gray-600 mb-1'

export default function RightsPage() {
  const [list, setList] = useState<RightPackage[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<RightPackage | null>(null)
  const [editSaving, setEditSaving] = useState(false)

  const load = () => fetch('/api/rights').then((r) => r.json()).then((d) => { setList(d); setLoading(false) })
  useEffect(() => { load() }, [])

  const setF = (k: string, v: string | number | boolean) => setForm((f) => ({ ...f, [k]: v }))
  const setE = (k: string, v: string | number | boolean) => setEditForm((f) => f ? { ...f, [k]: v } : f)

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    try {
      const res = await fetch('/api/rights', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      if (!res.ok) { const d = await res.json().catch(() => ({})); alert(d.error || '添加失败，请重试') }
      else { setForm({ ...EMPTY_FORM }); load() }
    } catch { alert('网络错误，请重试') } finally { setSaving(false) }
  }

  const startEdit = (p: RightPackage) => { setEditId(p.id); setEditForm({ ...p }) }

  const handleEditSave = async () => {
    if (!editForm) return; setEditSaving(true)
    try {
      const res = await fetch(`/api/rights/${editForm.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(editForm) })
      if (!res.ok) { const d = await res.json().catch(() => ({})); alert(d.error || '保存失败，请重试') }
      else { setEditId(null); setEditForm(null); load() }
    } catch { alert('网络错误，请重试') } finally { setEditSaving(false) }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除该权益包？')) return
    try {
      const res = await fetch(`/api/rights/${id}`, { method: 'DELETE' })
      if (!res.ok) { const d = await res.json(); alert('删除失败：' + (d.error || res.status)) }
      else load()
    } catch { alert('删除失败，请重试') }
  }

  const typeLabel = (t: string) => (t === 'disease' ? '慢病专治包' : '人群关爱包')

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">慢病共治权益包管理</h2>
        <p className="text-sm text-gray-500 mt-1">共 {list.length} 个权益包（专治包 + 人群包）</p>
      </div>

      <form onSubmit={handleAdd} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">添加权益包</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div><label className={LABEL}>key（唯一标识）*</label>
            <input required value={form.key} onChange={(e) => setF('key', e.target.value)} className={FIELD} placeholder="diabetes" /></div>
          <div><label className={LABEL}>类型</label>
            <select value={form.type} onChange={(e) => setF('type', e.target.value)} className={FIELD}>
              <option value="disease">慢病专治包</option><option value="people">人群关爱包</option>
            </select></div>
          <div><label className={LABEL}>名称 *</label>
            <input required value={form.title} onChange={(e) => setF('title', e.target.value)} className={FIELD} placeholder="糖代謝共治包" /></div>
          <div><label className={LABEL}>英文名</label>
            <input value={form.titleEn} onChange={(e) => setF('titleEn', e.target.value)} className={FIELD} placeholder="DIABETES" /></div>
          <div><label className={LABEL}>年龄范围（人群包）</label>
            <input value={form.ageRange} onChange={(e) => setF('ageRange', e.target.value)} className={FIELD} placeholder="60 歲以上" /></div>
          <div><label className={LABEL}>图标 emoji</label>
            <input value={form.icon} onChange={(e) => setF('icon', e.target.value)} className={FIELD} placeholder="👴" /></div>
          <div className="sm:col-span-3"><label className={LABEL}>适合人群</label>
            <input value={form.fit} onChange={(e) => setF('fit', e.target.value)} className={FIELD} placeholder="適合 2 型糖尿病、長期口服降糖藥或使用胰島素的人群" /></div>
          <div className="sm:col-span-3"><label className={LABEL}>服务清单（每行一条）</label>
            <textarea value={form.services} onChange={(e) => setF('services', e.target.value)} rows={4} className={FIELD} placeholder={'季度視頻復診與調藥方案\n處方開具、原包裝藥品直郵'} /></div>
          <div><label className={LABEL}>处方药配对</label>
            <input value={form.drugRx} onChange={(e) => setF('drugRx', e.target.value)} className={FIELD} placeholder="顧糖維 XR 長效" /></div>
          <div><label className={LABEL}>保健品配对</label>
            <input value={form.supplement} onChange={(e) => setF('supplement', e.target.value)} className={FIELD} placeholder="血糖安 Sugar Blocker" /></div>
          <div><label className={LABEL}>配搭要点</label>
            <input value={form.tagline} onChange={(e) => setF('tagline', e.target.value)} className={FIELD} placeholder="控糖基礎用藥，兼顧抗糖與體重" /></div>
          <div><label className={LABEL}>总值（原价，如 1,200）</label>
            <input value={form.totalValue} onChange={(e) => setF('totalValue', e.target.value)} className={FIELD} placeholder="1,200" /></div>
          <div><label className={LABEL}>包价（权益包价，如 799）</label>
            <input value={form.price} onChange={(e) => setF('price', e.target.value)} className={FIELD} placeholder="799" /></div>
          <div><label className={LABEL}>优惠（如 省 33%）</label>
            <input value={form.discount} onChange={(e) => setF('discount', e.target.value)} className={FIELD} placeholder="省 33%" /></div>
          <div className="sm:col-span-3"><label className={LABEL}>器械与监测（如 ER1 心电贴 + 首月动态心电）</label>
            <input value={form.device} onChange={(e) => setF('device', e.target.value)} className={FIELD} placeholder="樂普心安寶 ER1 心口貼 ×1 · 首月 24 小時動態心電監測" /></div>
          <div className="sm:col-span-3"><label className={LABEL}>用药提示（每行一条）</label>
            <textarea value={form.notes} onChange={(e) => setF('notes', e.target.value)} rows={3} className={FIELD} placeholder={'漏服勿自行補雙倍劑量\n拔牙、胃鏡等有創操作前告知醫生'} /></div>
          <div><label className={LABEL}>排序权重</label>
            <input type="number" min={0} value={form.sortOrder} onChange={(e) => setF('sortOrder', parseInt(e.target.value) || 0)} className={FIELD} /></div>
        </div>
        <button type="submit" disabled={saving} className="mt-4 px-5 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors disabled:opacity-60">
          {saving ? '添加中...' : '+ 添加'}
        </button>
      </form>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="text-center py-12 text-gray-400 text-sm">加载中...</div>
        ) : list.length === 0 ? (
          <div className="text-center py-16 text-gray-400"><p className="text-4xl mb-3">💊</p><p className="text-sm">暂无权益包，请在上方添加</p></div>
        ) : (
          <div className="divide-y divide-gray-50">
            {list.map((p) =>
              editId === p.id && editForm ? (
                <div key={p.id} className="p-5 bg-blue-50/40">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                    <div><label className={LABEL}>key</label><input value={editForm.key} onChange={(e) => setE('key', e.target.value)} className={FIELD} /></div>
                    <div><label className={LABEL}>类型</label><select value={editForm.type} onChange={(e) => setE('type', e.target.value)} className={FIELD}><option value="disease">慢病专治包</option><option value="people">人群关爱包</option></select></div>
                    <div><label className={LABEL}>名称 *</label><input value={editForm.title} onChange={(e) => setE('title', e.target.value)} className={FIELD} /></div>
                    <div><label className={LABEL}>英文名</label><input value={editForm.titleEn || ''} onChange={(e) => setE('titleEn', e.target.value)} className={FIELD} /></div>
                    <div><label className={LABEL}>年龄范围</label><input value={editForm.ageRange || ''} onChange={(e) => setE('ageRange', e.target.value)} className={FIELD} /></div>
                    <div><label className={LABEL}>图标</label><input value={editForm.icon || ''} onChange={(e) => setE('icon', e.target.value)} className={FIELD} /></div>
                    <div className="sm:col-span-3"><label className={LABEL}>适合人群</label><input value={editForm.fit || ''} onChange={(e) => setE('fit', e.target.value)} className={FIELD} /></div>
                    <div className="sm:col-span-3"><label className={LABEL}>服务清单（每行一条）</label><textarea value={editForm.services || ''} onChange={(e) => setE('services', e.target.value)} rows={4} className={FIELD} /></div>
                    <div><label className={LABEL}>处方药配对</label><input value={editForm.drugRx || ''} onChange={(e) => setE('drugRx', e.target.value)} className={FIELD} /></div>
                    <div><label className={LABEL}>保健品配对</label><input value={editForm.supplement || ''} onChange={(e) => setE('supplement', e.target.value)} className={FIELD} /></div>
                    <div><label className={LABEL}>配搭要点</label><input value={editForm.tagline || ''} onChange={(e) => setE('tagline', e.target.value)} className={FIELD} /></div>
                    <div><label className={LABEL}>总值</label><input value={editForm.totalValue || ''} onChange={(e) => setE('totalValue', e.target.value)} className={FIELD} placeholder="1,200" /></div>
                    <div><label className={LABEL}>包价</label><input value={editForm.price || ''} onChange={(e) => setE('price', e.target.value)} className={FIELD} placeholder="799" /></div>
                    <div><label className={LABEL}>优惠</label><input value={editForm.discount || ''} onChange={(e) => setE('discount', e.target.value)} className={FIELD} placeholder="省 33%" /></div>
                    <div className="sm:col-span-3"><label className={LABEL}>器械与监测</label><input value={editForm.device || ''} onChange={(e) => setE('device', e.target.value)} className={FIELD} placeholder="樂普心安寶 ER1 心口貼" /></div>
                    <div className="sm:col-span-3"><label className={LABEL}>用药提示（每行一条）</label><textarea value={editForm.notes || ''} onChange={(e) => setE('notes', e.target.value)} rows={3} className={FIELD} /></div>
                    <div><label className={LABEL}>排序</label><input type="number" min={0} value={editForm.sortOrder} onChange={(e) => setE('sortOrder', parseInt(e.target.value) || 0)} className={FIELD} /></div>
                    <div className="flex items-end"><label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer"><input type="checkbox" checked={editForm.isActive} onChange={(e) => setE('isActive', e.target.checked)} />前台显示</label></div>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={handleEditSave} disabled={editSaving} className="px-5 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors disabled:opacity-60">{editSaving ? '保存中...' : '保存'}</button>
                    <button onClick={() => { setEditId(null); setEditForm(null) }} className="px-5 py-2 bg-gray-100 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-200 transition-colors">取消</button>
                  </div>
                </div>
              ) : (
                <div key={p.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                  <div className="text-2xl">{p.icon || '💊'}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate">{p.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">{typeLabel(p.type)}</span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${p.isActive ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{p.isActive ? '显示中' : '已隐藏'}</span>
                      <span className="text-xs text-gray-400">{p.key}</span>
                    </div>
                  </div>
                  <div className="text-xs text-gray-400 w-10 text-center flex-shrink-0"><span className="block text-gray-500 font-medium">{p.sortOrder}</span><span className="text-gray-400">排序</span></div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={() => startEdit(p)} className="px-3 py-1.5 text-xs font-medium text-brand-navy border border-brand-navy/20 rounded-lg hover:bg-brand-navy/5 transition-colors">编辑</button>
                    <button onClick={() => handleDelete(p.id)} className="px-3 py-1.5 text-xs font-medium text-red-500 border border-red-200 rounded-lg hover:bg-red-50 transition-colors">删除</button>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  )
}
