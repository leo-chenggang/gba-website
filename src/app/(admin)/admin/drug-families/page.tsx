'use client'

import { useEffect, useState } from 'react'
import ImageUploader from '@/components/ui/ImageUploader'
import BatchActionBar from '@/components/admin/BatchActionBar'

interface DrugFamily {
  id: number
  slug: string
  diseaseCategory: string
  genericName: string
  genericNameEn: string | null
  hkBrandName: string
  hkProductName: string | null
  mainlandBrand: string | null
  isOriginator: boolean
  manufacturer: string | null
  certHolder: string | null
  regNos: string | null
  legalClass: string
  reviewStatus: string
  dosageForm: string | null
  techIcon: string | null
  dosageOptions: string | null
  techSelling: string | null
  identity: string | null
  formulation: string | null
  indication: string | null
  usage: string | null
  adverse: string | null
  interaction: string | null
  blackBox: string | null
  specWarning: string | null
  storageTemp: string | null
  imageUrl: string | null
  hkRegZoomUrl: string | null
  labelBackUrl: string | null
  variantImages: string | null
  processImageUrl: string | null
  specDetail: string | null
  coaNote: string | null
  slaNote: string | null
  sortOrder: number
  isActive: boolean
  _count?: { skus: number }
}

const DISEASES = ['高尿酸/痛风', '高血压', '高血脂', '冠心病/抗栓', '糖尿病']

const EMPTY = {
  slug: '', diseaseCategory: '高血压', genericName: '', genericNameEn: '', hkBrandName: '', hkProductName: '',
  mainlandBrand: '', isOriginator: true, manufacturer: '', certHolder: '', regNos: '', legalClass: 'POM',
  dosageForm: '', techIcon: '', dosageOptions: '', techSelling: '',
  identity: '', formulation: '', indication: '', usage: '', adverse: '', interaction: '',
  blackBox: '', specWarning: '', storageTemp: '', sortOrder: 0,
}

const FIELD = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy'
const LABEL = 'block text-xs font-medium text-gray-600 mb-1'

export default function DrugFamiliesPage() {
  const [list, setList] = useState<DrugFamily[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ ...EMPTY })
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<DrugFamily | null>(null)
  const [editSaving, setEditSaving] = useState(false)
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const toggleSelect = (id: number) => setSelectedIds((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id])

  const load = () => fetch('/api/drug-families').then((r) => r.json()).then((d) => { setList(d); setLoading(false) })
  useEffect(() => { load() }, [])

  const setF = (k: string, v: string | number | boolean) => setForm((f) => ({ ...f, [k]: v }))
  const setE = (k: string, v: string | number | boolean) => setEditForm((f) => f ? { ...f, [k]: v } : f)

  // 剂量规格级实盒图映射（Variant Image Binding）
  const variantList = (f: DrugFamily) => {
    const dosages = (f.dosageOptions || '').split(/[,，]/).map((s) => s.trim()).filter(Boolean)
    const map: Record<string, string> = {}
    try { JSON.parse(f.variantImages || '[]').forEach((v: { dosage: string; imageUrl?: string }) => { if (v.dosage) map[v.dosage] = v.imageUrl || '' }) } catch {}
    return dosages.map((d) => ({ dosage: d, imageUrl: map[d] || '' }))
  }
  const setVariantImage = (dosage: string, url: string) => {
    if (!editForm) return
    const dosages = (editForm.dosageOptions || '').split(/[,，]/).map((s) => s.trim()).filter(Boolean)
    const map: Record<string, string> = {}
    try { JSON.parse(editForm.variantImages || '[]').forEach((v: { dosage: string; imageUrl?: string }) => { if (v.dosage) map[v.dosage] = v.imageUrl || '' }) } catch {}
    map[dosage] = url
    setE('variantImages', JSON.stringify(dosages.map((d) => ({ dosage: d, imageUrl: map[d] || '' }))))
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    try {
      const res = await fetch('/api/drug-families', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      if (!res.ok) { const d = await res.json().catch(() => ({})); alert(d.error || '添加失败') }
      else { setForm({ ...EMPTY }); load() }
    } catch { alert('网络错误') } finally { setSaving(false) }
  }

  const handleEditSave = async () => {
    if (!editForm) return; setEditSaving(true)
    try {
      const res = await fetch(`/api/drug-families/${editForm.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(editForm) })
      if (!res.ok) { const d = await res.json().catch(() => ({})); alert(d.error || '保存失败') }
      else { setEditId(null); setEditForm(null); load() }
    } catch { alert('网络错误') } finally { setEditSaving(false) }
  }

  const handleClone = async (id: number) => {
    try {
      const res = await fetch(`/api/drug-families/${id}/clone`, { method: 'POST' })
      if (!res.ok) { const d = await res.json().catch(() => ({})); alert(d.error || '克隆失败') }
      else load()
    } catch { alert('克隆失败') }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除该药品家族？关联 SKU 会一并删除')) return
    try {
      const res = await fetch(`/api/drug-families/${id}`, { method: 'DELETE' })
      if (!res.ok) { const d = await res.json(); alert('删除失败：' + (d.error || res.status)) }
      else load()
    } catch { alert('删除失败') }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">药品家族管理（单品主数据）</h2>
        <p className="text-sm text-gray-500 mt-1">共 {list.length} 个药品家族 · 覆盖 5 大病症 · 57 款 SKU 组装来源</p>
      </div>

      {/* 添加表单 */}
      <form onSubmit={handleAdd} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">添加药品家族</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div><label className={LABEL}>slug（唯一标识）*</label><input required value={form.slug} onChange={(e) => setF('slug', e.target.value)} className={FIELD} placeholder="norvasc" /></div>
          <div><label className={LABEL}>病症分类 *</label>
            <select value={form.diseaseCategory} onChange={(e) => setF('diseaseCategory', e.target.value)} className={FIELD}>
              {DISEASES.map((d) => <option key={d} value={d}>{d}</option>)}
            </select></div>
          <div><label className={LABEL}>内地通用名 *</label><input required value={form.genericName} onChange={(e) => setF('genericName', e.target.value)} className={FIELD} placeholder="氨氯地平" /></div>
          <div><label className={LABEL}>英文通用名</label><input value={form.genericNameEn} onChange={(e) => setF('genericNameEn', e.target.value)} className={FIELD} placeholder="amlodipine" /></div>
          <div><label className={LABEL}>港版药名 *</label><input required value={form.hkBrandName} onChange={(e) => setF('hkBrandName', e.target.value)} className={FIELD} placeholder="健压乐" /></div>
          <div><label className={LABEL}>港版注册产品名</label><input value={form.hkProductName} onChange={(e) => setF('hkProductName', e.target.value)} className={FIELD} placeholder="NORVASC TAB" /></div>
          <div><label className={LABEL}>内地商品名</label><input value={form.mainlandBrand} onChange={(e) => setF('mainlandBrand', e.target.value)} className={FIELD} placeholder="络活喜" /></div>
          <div><label className={LABEL}>原研/仿制</label>
            <select value={form.isOriginator ? '1' : '0'} onChange={(e) => setF('isOriginator', e.target.value === '1')} className={FIELD}>
              <option value="1">跨国原研药</option><option value="0">国际大厂品牌仿制药</option>
            </select></div>
          <div><label className={LABEL}>法定分类</label>
            <select value={form.legalClass} onChange={(e) => setF('legalClass', e.target.value)} className={FIELD}>
              <option value="POM">POM 处方药</option><option value="NP">NP 非处方药</option>
            </select></div>
          <div><label className={LABEL}>药厂</label><input value={form.manufacturer} onChange={(e) => setF('manufacturer', e.target.value)} className={FIELD} placeholder="辉瑞" /></div>
          <div><label className={LABEL}>香港持证商</label><input value={form.certHolder} onChange={(e) => setF('certHolder', e.target.value)} className={FIELD} placeholder="晖致" /></div>
          <div><label className={LABEL}>香港注册号（逗号分隔）</label><input value={form.regNos} onChange={(e) => setF('regNos', e.target.value)} className={FIELD} placeholder="HK-33731, HK-33732" /></div>
          <div><label className={LABEL}>剂型工艺</label><input value={form.dosageForm} onChange={(e) => setF('dosageForm', e.target.value)} className={FIELD} placeholder="GITS 渗透泵" /></div>
          <div><label className={LABEL}>剂型图标（短词）</label><input value={form.techIcon} onChange={(e) => setF('techIcon', e.target.value)} className={FIELD} placeholder="渗透泵" /></div>
          <div><label className={LABEL}>剂量规格（逗号分隔）</label><input value={form.dosageOptions} onChange={(e) => setF('dosageOptions', e.target.value)} className={FIELD} placeholder="5mg,10mg" /></div>
          <div className="sm:col-span-3"><label className={LABEL}>剂型工艺核心卖点</label><input value={form.techSelling} onChange={(e) => setF('techSelling', e.target.value)} className={FIELD} placeholder="缓慢释放、血药浓度更平稳" /></div>
          <div><label className={LABEL}>排序权重</label><input type="number" min={0} value={form.sortOrder} onChange={(e) => setF('sortOrder', parseInt(e.target.value) || 0)} className={FIELD} /></div>
        </div>
        <button type="submit" disabled={saving} className="mt-4 px-5 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors disabled:opacity-60">{saving ? '添加中...' : '+ 添加'}</button>
        <p className="text-xs text-gray-400 mt-2">6 大医学信息模块在下方「编辑」中填写。</p>
      </form>

      {/* 列表 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? <div className="text-center py-12 text-gray-400 text-sm">加载中...</div> : list.length === 0 ? (
          <div className="text-center py-16 text-gray-400"><p className="text-4xl mb-3">💊</p><p className="text-sm">暂无药品家族</p></div>
        ) : (
          <div className="divide-y divide-gray-50">
            {list.map((f) => editId === f.id && editForm ? (
              <div key={f.id} className="p-5 bg-blue-50/40">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                  <div><label className={LABEL}>slug</label><input value={editForm.slug} onChange={(e) => setE('slug', e.target.value)} className={FIELD} /></div>
                  <div><label className={LABEL}>病症分类</label><select value={editForm.diseaseCategory} onChange={(e) => setE('diseaseCategory', e.target.value)} className={FIELD}>{DISEASES.map((d) => <option key={d} value={d}>{d}</option>)}</select></div>
                  <div><label className={LABEL}>内地通用名</label><input value={editForm.genericName} onChange={(e) => setE('genericName', e.target.value)} className={FIELD} /></div>
                  <div><label className={LABEL}>英文通用名</label><input value={editForm.genericNameEn || ''} onChange={(e) => setE('genericNameEn', e.target.value)} className={FIELD} /></div>
                  <div><label className={LABEL}>港版药名</label><input value={editForm.hkBrandName} onChange={(e) => setE('hkBrandName', e.target.value)} className={FIELD} /></div>
                  <div><label className={LABEL}>港版注册产品名</label><input value={editForm.hkProductName || ''} onChange={(e) => setE('hkProductName', e.target.value)} className={FIELD} /></div>
                  <div><label className={LABEL}>内地商品名</label><input value={editForm.mainlandBrand || ''} onChange={(e) => setE('mainlandBrand', e.target.value)} className={FIELD} /></div>
                  <div><label className={LABEL}>原研/仿制</label><select value={editForm.isOriginator ? '1' : '0'} onChange={(e) => setE('isOriginator', e.target.value === '1')} className={FIELD}><option value="1">跨国原研药</option><option value="0">品牌仿制药</option></select></div>
                  <div><label className={LABEL}>法定分类</label><select value={editForm.legalClass} onChange={(e) => setE('legalClass', e.target.value)} className={FIELD}><option value="POM">POM 处方药</option><option value="NP">NP 非处方药</option></select></div>
                  <div><label className={LABEL}>药厂</label><input value={editForm.manufacturer || ''} onChange={(e) => setE('manufacturer', e.target.value)} className={FIELD} /></div>
                  <div><label className={LABEL}>香港持证商</label><input value={editForm.certHolder || ''} onChange={(e) => setE('certHolder', e.target.value)} className={FIELD} /></div>
                  <div><label className={LABEL}>香港注册号</label><input value={editForm.regNos || ''} onChange={(e) => setE('regNos', e.target.value)} className={FIELD} /></div>
                  <div><label className={LABEL}>剂型工艺</label><input value={editForm.dosageForm || ''} onChange={(e) => setE('dosageForm', e.target.value)} className={FIELD} /></div>
                  <div><label className={LABEL}>剂型图标</label><input value={editForm.techIcon || ''} onChange={(e) => setE('techIcon', e.target.value)} className={FIELD} /></div>
                  <div><label className={LABEL}>剂量规格</label><input value={editForm.dosageOptions || ''} onChange={(e) => setE('dosageOptions', e.target.value)} className={FIELD} /></div>
                  <div className="sm:col-span-3"><label className={LABEL}>剂型工艺核心卖点</label><input value={editForm.techSelling || ''} onChange={(e) => setE('techSelling', e.target.value)} className={FIELD} /></div>

                  <div className="sm:col-span-3 border-t border-blue-100 pt-3"><p className="text-xs font-semibold text-brand-navy mb-2">6 大医学信息模块</p></div>
                  <div className="sm:col-span-3"><label className={LABEL}>① 身份与注册资质</label><textarea value={editForm.identity || ''} onChange={(e) => setE('identity', e.target.value)} rows={2} className={FIELD} /></div>
                  <div className="sm:col-span-3"><label className={LABEL}>② 剂型工艺与临床优势</label><textarea value={editForm.formulation || ''} onChange={(e) => setE('formulation', e.target.value)} rows={2} className={FIELD} /></div>
                  <div className="sm:col-span-3"><label className={LABEL}>③ 权威适应症与循证</label><textarea value={editForm.indication || ''} onChange={(e) => setE('indication', e.target.value)} rows={2} className={FIELD} /></div>
                  <div className="sm:col-span-3"><label className={LABEL}>④ 规范用法与必读科普</label><textarea value={editForm.usage || ''} onChange={(e) => setE('usage', e.target.value)} rows={2} className={FIELD} /></div>
                  <div className="sm:col-span-3"><label className={LABEL}>⑤ 不良反应与复查建议</label><textarea value={editForm.adverse || ''} onChange={(e) => setE('adverse', e.target.value)} rows={2} className={FIELD} /></div>
                  <div className="sm:col-span-3"><label className={LABEL}>⑥ 联用提示与储存管理</label><textarea value={editForm.interaction || ''} onChange={(e) => setE('interaction', e.target.value)} rows={2} className={FIELD} /></div>

                  <div className="sm:col-span-3 border-t border-blue-100 pt-3"><p className="text-xs font-semibold text-brand-navy mb-2">安全警示</p></div>
                  <div className="sm:col-span-3"><label className={LABEL}>FDA 黑框警示</label><textarea value={editForm.blackBox || ''} onChange={(e) => setE('blackBox', e.target.value)} rows={2} className={FIELD} /></div>
                  <div className="sm:col-span-3"><label className={LABEL}>规格/人群差异警示（琥珀色）</label><textarea value={editForm.specWarning || ''} onChange={(e) => setE('specWarning', e.target.value)} rows={2} className={FIELD} /></div>
                  <div><label className={LABEL}>储存温控</label><input value={editForm.storageTemp || ''} onChange={(e) => setE('storageTemp', e.target.value)} className={FIELD} /></div>

                  <div className="sm:col-span-3 border-t border-blue-100 pt-3"><p className="text-xs font-semibold text-brand-navy mb-2">资质与素材（§7.2 内容校准）</p></div>
                  <div className="sm:col-span-3"><label className={LABEL}>每粒毫克数 / 全成分标签</label><textarea value={editForm.specDetail || ''} onChange={(e) => setE('specDetail', e.target.value)} rows={2} className={FIELD} placeholder="如：每粒含 XX 成分 XXmg" /></div>
                  <div className="sm:col-span-3"><label className={LABEL}>批次 COA 资质说明</label><textarea value={editForm.coaNote || ''} onChange={(e) => setE('coaNote', e.target.value)} rows={2} className={FIELD} placeholder="如：原厂批次 COA 已归档" /></div>
                  <div className="sm:col-span-3"><label className={LABEL}>服务时效 SLA</label><textarea value={editForm.slaNote || ''} onChange={(e) => setE('slaNote', e.target.value)} rows={2} className={FIELD} placeholder="如：乐普 ER1 专家解读 X 小时内出具" /></div>
                  <div className="sm:col-span-3">
                    <ImageUploader value={editForm.imageUrl || ''} onChange={(url) => setE('imageUrl', url)} folder="drug-families" label="白底高清实盒图" aspectRatio="1:1" />
                  </div>
                  <div className="sm:col-span-3">
                    <ImageUploader value={editForm.processImageUrl || ''} onChange={(url) => setE('processImageUrl', url)} folder="drug-families" label="工艺原理简图" aspectRatio="16:9" />
                  </div>
                  <div className="sm:col-span-3">
                    <ImageUploader value={editForm.hkRegZoomUrl || ''} onChange={(url) => setE('hkRegZoomUrl', url)} folder="drug-families" label="HK 注册号 / 批号细节图（放大镜核验）" aspectRatio="4:3" />
                  </div>
                  <div className="sm:col-span-3">
                    <ImageUploader value={editForm.labelBackUrl || ''} onChange={(url) => setE('labelBackUrl', url)} folder="drug-families" label="背面成分表 / 说明书实拍" aspectRatio="4:3" />
                  </div>
                  {variantList(editForm).length > 0 && (
                    <div className="sm:col-span-3 border-t border-blue-100 pt-3">
                      <p className="text-xs font-semibold text-brand-navy mb-2">剂量规格级实盒图（Variant Image Binding）</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {variantList(editForm).map((v) => (
                          <ImageUploader key={v.dosage} value={v.imageUrl} onChange={(url) => setVariantImage(v.dosage, url)} folder="drug-families" label={`${v.dosage} 规格实盒图（未上传则继承默认主图）`} aspectRatio="1:1" />
                        ))}
                      </div>
                    </div>
                  )}
                  <div><label className={LABEL}>排序</label><input type="number" min={0} value={editForm.sortOrder} onChange={(e) => setE('sortOrder', parseInt(e.target.value) || 0)} className={FIELD} /></div>
                  <div className="flex items-end"><label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer"><input type="checkbox" checked={editForm.isActive} onChange={(e) => setE('isActive', e.target.checked)} />前台显示</label></div>
                </div>
                <div className="flex gap-3">
                  <button onClick={handleEditSave} disabled={editSaving} className="px-5 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors disabled:opacity-60">{editSaving ? '保存中...' : '保存'}</button>
                  <button onClick={() => { setEditId(null); setEditForm(null) }} className="px-5 py-2 bg-gray-100 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-200 transition-colors">取消</button>
                </div>
              </div>
            ) : (
              <div key={f.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                <input type="checkbox" checked={selectedIds.includes(f.id)} onChange={() => toggleSelect(f.id)} className="w-4 h-4 shrink-0 accent-brand-navy" />
                <div className="w-10 h-10 rounded-lg bg-clinical-navy text-white flex items-center justify-center text-xs font-bold shrink-0">{f.diseaseCategory.slice(0, 1)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-gray-800 truncate">{f.hkBrandName}</p>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${f.isOriginator ? 'bg-clinical-teal/10 text-clinical-teal' : 'bg-clinical-navy/10 text-clinical-navy'}`}>{f.isOriginator ? '原研' : '仿制'}</span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">{f.diseaseCategory}</span>
                    <span className="text-xs text-gray-400">{f.genericName}{f.mainlandBrand ? ` · ${f.mainlandBrand}` : ''}</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-2 flex-wrap">
                    {f.regNos || '未填注册号'} · {f.legalClass}
                    {f.reviewStatus === 'PENDING_REVIEW' && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">注册号待药剂师实盒复核</span>
                    )}
                    {f.reviewStatus === 'VERIFIED' && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">已核验</span>
                    )}
                    {f.reviewStatus === 'FROZEN' && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-gray-100 text-gray-600 border border-gray-200">已冻结</span>
                    )}
                  </p>
                </div>
                <div className="text-xs text-gray-400 w-16 text-center flex-shrink-0"><span className="block text-gray-600 font-medium text-lg">{f._count?.skus ?? 0}</span>SKU</div>
                <div className="text-xs text-gray-400 w-10 text-center flex-shrink-0"><span className="block text-gray-500 font-medium">{f.sortOrder}</span>排序</div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={() => { setEditId(f.id); setEditForm({ ...f }) }} className="px-3 py-1.5 text-xs font-medium text-brand-navy border border-brand-navy/20 rounded-lg hover:bg-brand-navy/5 transition-colors">编辑</button>
                  <button onClick={() => handleClone(f.id)} className="px-3 py-1.5 text-xs font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">克隆</button>
                  <button onClick={() => handleDelete(f.id)} className="px-3 py-1.5 text-xs font-medium text-red-500 border border-red-200 rounded-lg hover:bg-red-50 transition-colors">删除</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <BatchActionBar resourceType="DrugFamily" selectedIds={selectedIds} onClear={() => setSelectedIds([])} />
    </div>
  )
}
