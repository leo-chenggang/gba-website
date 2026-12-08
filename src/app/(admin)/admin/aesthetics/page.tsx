'use client'

import { useEffect, useState, useCallback } from 'react'
import { Plus, Pencil, Trash2, Sparkles, Gem, Pill, CalendarCheck, Handshake, Network } from 'lucide-react'

// KEE 醫美中心後台管理 — 4 個頁籤：服務 / 醫美產品 / 保健品 / 預約
// 閉環後端：預約落庫後在此查看與跟進（pending → contacted → closed）

type Tab = 'services' | 'products' | 'supplements' | 'appointments' | 'procurement' | 'referrals'

interface AestheticService { id: number; key: string; title: string; titleEn: string | null; description: string | null; icon: string | null; sortOrder: number; isActive: boolean }
interface AestheticProduct { id: number; name: string; nickname: string | null; category: string; tagline: string | null; description: string | null; madeIn: string | null; sortOrder: number; isActive: boolean }
interface WellnessSupplement { id: number; name: string; nameEn: string | null; madeIn: string | null; description: string | null; sortOrder: number; isActive: boolean }
interface AestheticAppointment { id: number; name: string; phone: string | null; service: string | null; interest: string | null; message: string | null; referralOrg: string | null; referralName: string | null; status: string; createdAt: string }
interface ProcurementInquiry { id: number; companyName: string; contactName: string; phone: string | null; email: string | null; wechat: string | null; category: string; items: string; quantity: string | null; message: string | null; referralOrg: string | null; referralName: string | null; status: string; createdAt: string }
interface ReferralPartner { id: number; name: string; code: string | null; sortOrder: number; isActive: boolean }

const TABS: { key: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'services', label: '核心服務', icon: Sparkles },
  { key: 'products', label: '醫美產品', icon: Gem },
  { key: 'supplements', label: '保健品', icon: Pill },
  { key: 'appointments', label: '預約諮詢', icon: CalendarCheck },
  { key: 'procurement', label: '合作採購', icon: Handshake },
  { key: 'referrals', label: '推薦機構', icon: Network },
]

const inputCls = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#A65A6A]'

export default function AestheticsAdminPage() {
  const [tab, setTab] = useState<Tab>('services')

  const [services, setServices] = useState<AestheticService[]>([])
  const [products, setProducts] = useState<AestheticProduct[]>([])
  const [supplements, setSupplements] = useState<WellnessSupplement[]>([])
  const [appointments, setAppointments] = useState<AestheticAppointment[]>([])
  const [procurements, setProcurements] = useState<ProcurementInquiry[]>([])
  const [referralPartners, setReferralPartners] = useState<ReferralPartner[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [s, p, sp, a, pc, rp] = await Promise.all([
        fetch('/api/aesthetics/services', { cache: 'no-store' }).then((r) => r.json()),
        fetch('/api/aesthetics/products', { cache: 'no-store' }).then((r) => r.json()),
        fetch('/api/aesthetics/supplements', { cache: 'no-store' }).then((r) => r.json()),
        fetch('/api/aesthetics/appointments', { cache: 'no-store' }).then((r) => r.json()),
        fetch('/api/procurement', { cache: 'no-store' }).then((r) => r.json()),
        fetch('/api/referral-partners?all=1', { cache: 'no-store' }).then((r) => r.json()),
      ])
      setServices(s || []); setProducts(p || []); setSupplements(sp || []); setAppointments(a || []); setProcurements(pc || []); setReferralPartners(rp || [])
    } catch { /* 忽略加載錯誤 */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  // 乐观更新（对齐 React Query optimistic update）：删除后立即从本地 state 移除，再 load() 兜底刷新
  const del = async (endpoint: string, id: number) => {
    if (!confirm('確定刪除？')) return
    await fetch(`${endpoint}?id=${id}`, { method: 'DELETE' })
    if (endpoint.includes('referral')) setReferralPartners(prev => prev.filter(x => x.id !== id))
    else if (endpoint.includes('services')) setServices(prev => prev.filter(x => x.id !== id))
    else if (endpoint.includes('products')) setProducts(prev => prev.filter(x => x.id !== id))
    else if (endpoint.includes('supplements')) setSupplements(prev => prev.filter(x => x.id !== id))
    load()
  }

  // 上架/下架切換（軟刪）：PUT 後立即乐观切换 isActive，再 load() 兜底
  const toggle = async (endpoint: string, id: number, current: boolean) => {
    await fetch(endpoint, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, isActive: !current }) })
    if (endpoint.includes('referral')) setReferralPartners(prev => prev.map(x => x.id === id ? { ...x, isActive: !current } : x))
    else if (endpoint.includes('services')) setServices(prev => prev.map(x => x.id === id ? { ...x, isActive: !current } : x))
    else if (endpoint.includes('products')) setProducts(prev => prev.map(x => x.id === id ? { ...x, isActive: !current } : x))
    else if (endpoint.includes('supplements')) setSupplements(prev => prev.map(x => x.id === id ? { ...x, isActive: !current } : x))
    load()
  }

  const updateStatus = async (id: number, status: string) => {
    await fetch('/api/aesthetics/appointments', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) })
    load()
  }

  const updateProcurementStatus = async (id: number, status: string) => {
    await fetch('/api/procurement', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) })
    load()
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">醫美中心管理</h2>
        <p className="text-sm text-gray-500 mt-1">KEE 醫美中心 · 服務 / 醫美產品 / 保健品 / 預約跟進（前台 /medical-aesthetics 同步顯示）</p>
      </div>

      {/* 頁籤 */}
      <div className="flex flex-wrap gap-2 mb-6">
        {TABS.map((t) => {
          const Icon = t.icon
          const active = tab === t.key
          return (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${active ? 'bg-[#A65A6A] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
              <Icon className="w-4 h-4" />{t.label}
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">加載中...</div>
      ) : tab === 'services' ? (
        <ServiceTab rows={services} reload={load} onDel={(id) => del('/api/aesthetics/services', id)} onToggle={(id, cur) => toggle('/api/aesthetics/services', id, cur)} />
      ) : tab === 'products' ? (
        <ProductTab rows={products} reload={load} onDel={(id) => del('/api/aesthetics/products', id)} onToggle={(id, cur) => toggle('/api/aesthetics/products', id, cur)} />
      ) : tab === 'supplements' ? (
        <SupplementTab rows={supplements} reload={load} onDel={(id) => del('/api/aesthetics/supplements', id)} onToggle={(id, cur) => toggle('/api/aesthetics/supplements', id, cur)} />
      ) : tab === 'procurement' ? (
        <ProcurementTab rows={procurements} onStatus={updateProcurementStatus} />
      ) : tab === 'referrals' ? (
        <ReferralPartnerTab rows={referralPartners} reload={load} onDel={(id) => del('/api/referral-partners', id)} onToggle={(id, cur) => toggle('/api/referral-partners', id, cur)} onAdded={(item) => setReferralPartners(prev => [...prev, item])} />
      ) : (
        <AppointmentTab rows={appointments} onStatus={updateStatus} />
      )}
    </div>
  )
}

/* ── 服務 ── */
function ServiceTab({ rows, reload, onDel, onToggle }: { rows: AestheticService[]; reload: () => void; onDel: (id: number) => void; onToggle: (id: number, current: boolean) => void }) {
  const [form, setForm] = useState({ title: '', key: '', titleEn: '', description: '', icon: 'Sparkles', sortOrder: 0 })
  const [editId, setEditId] = useState<number | null>(null)
  const [edit, setEdit] = useState<Partial<AestheticService>>({})

  const add = async () => {
    if (!form.title.trim() || !form.key.trim()) return alert('標題與 key 為必填')
    await fetch('/api/aesthetics/services', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    setForm({ title: '', key: '', titleEn: '', description: '', icon: 'Sparkles', sortOrder: 0 })
    reload()
  }
  const saveEdit = async () => {
    await fetch('/api/aesthetics/services', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editId, ...edit }) })
    setEditId(null); reload()
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-5 border-b border-gray-100 grid grid-cols-2 md:grid-cols-6 gap-3 bg-gray-50">
        <input className={inputCls} placeholder="標題 *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input className={inputCls} placeholder="key *" value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value })} />
        <input className={inputCls} placeholder="英文標題" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} />
        <input className={inputCls} placeholder="icon(Sparkles等)" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
        <input className={inputCls} placeholder="描述" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button onClick={add} className="inline-flex items-center justify-center gap-1 px-4 py-2 bg-[#A65A6A] text-white text-sm font-semibold rounded-lg hover:bg-[#8E4A59]"><Plus className="w-4 h-4" />新增</button>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-100">
          <tr className="text-left text-gray-600">
            <th className="px-5 py-3 font-semibold">標題</th><th className="px-5 py-3 font-semibold">key</th><th className="px-5 py-3 font-semibold">描述</th><th className="px-5 py-3 font-semibold text-right">操作</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {rows.map((r) => editId === r.id ? (
            <tr key={r.id}><td colSpan={4} className="p-4 bg-rose-50/40">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <input className={inputCls} value={edit.title || ''} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
                <input className={inputCls} value={edit.key || ''} onChange={(e) => setEdit({ ...edit, key: e.target.value })} />
                <input className={inputCls} value={edit.titleEn || ''} onChange={(e) => setEdit({ ...edit, titleEn: e.target.value })} />
                <input className={inputCls} value={edit.icon || ''} onChange={(e) => setEdit({ ...edit, icon: e.target.value })} />
                <textarea className={`${inputCls} col-span-2 md:col-span-3`} rows={2} value={edit.description || ''} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
                <div className="flex items-center gap-2">
                  <button onClick={saveEdit} className="px-4 py-2 bg-[#A65A6A] text-white text-sm rounded-lg">保存</button>
                  <button onClick={() => setEditId(null)} className="px-4 py-2 bg-gray-100 text-gray-600 text-sm rounded-lg">取消</button>
                </div>
              </div>
            </td></tr>
          ) : (
            <tr key={r.id} className="hover:bg-gray-50">
              <td className="px-5 py-3 font-medium text-gray-800">{r.title}</td>
              <td className="px-5 py-3 text-gray-500">{r.key}</td>
              <td className="px-5 py-3 text-gray-500 line-clamp-1 max-w-xs">{r.description}</td>
              <td className="px-5 py-3 text-right space-x-2">
                <button onClick={() => onToggle(r.id, r.isActive)} className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${r.isActive ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-200 text-gray-500 hover:bg-gray-300'}`} title={r.isActive ? '點擊下架' : '點擊上架'}>
                  {r.isActive ? '已上架' : '已下架'}
                </button>
                <button onClick={() => { setEditId(r.id); setEdit(r) }} className="p-1.5 text-[#A65A6A] hover:bg-rose-50 rounded"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => onDel(r.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ── 醫美產品 ── */
function ProductTab({ rows, reload, onDel, onToggle }: { rows: AestheticProduct[]; reload: () => void; onDel: (id: number) => void; onToggle: (id: number, current: boolean) => void }) {
  const [form, setForm] = useState({ name: '', nickname: '', tagline: '', description: '', madeIn: '', sortOrder: 0 })
  const [editId, setEditId] = useState<number | null>(null)
  const [edit, setEdit] = useState<Partial<AestheticProduct>>({})

  const add = async () => {
    if (!form.name.trim()) return alert('產品名為必填')
    await fetch('/api/aesthetics/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, category: 'injectable' }) })
    setForm({ name: '', nickname: '', tagline: '', description: '', madeIn: '', sortOrder: 0 }); reload()
  }
  const saveEdit = async () => {
    await fetch('/api/aesthetics/products', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editId, ...edit }) })
    setEditId(null); reload()
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-5 border-b border-gray-100 grid grid-cols-2 md:grid-cols-6 gap-3 bg-gray-50">
        <input className={inputCls} placeholder="產品名 *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className={inputCls} placeholder="別名(美神針)" value={form.nickname} onChange={(e) => setForm({ ...form, nickname: e.target.value })} />
        <input className={inputCls} placeholder="定位(tagline)" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
        <input className={inputCls} placeholder="產地/廠商" value={form.madeIn} onChange={(e) => setForm({ ...form, madeIn: e.target.value })} />
        <input className={inputCls} placeholder="描述" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button onClick={add} className="inline-flex items-center justify-center gap-1 px-4 py-2 bg-[#A65A6A] text-white text-sm font-semibold rounded-lg hover:bg-[#8E4A59]"><Plus className="w-4 h-4" />新增</button>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-100">
          <tr className="text-left text-gray-600">
            <th className="px-5 py-3 font-semibold">產品</th><th className="px-5 py-3 font-semibold">別名</th><th className="px-5 py-3 font-semibold">定位</th><th className="px-5 py-3 font-semibold">描述</th><th className="px-5 py-3 font-semibold text-right">操作</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {rows.map((r) => editId === r.id ? (
            <tr key={r.id}><td colSpan={5} className="p-4 bg-rose-50/40">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <input className={inputCls} value={edit.name || ''} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
                <input className={inputCls} value={edit.nickname || ''} onChange={(e) => setEdit({ ...edit, nickname: e.target.value })} />
                <input className={inputCls} value={edit.tagline || ''} onChange={(e) => setEdit({ ...edit, tagline: e.target.value })} />
                <input className={inputCls} value={edit.madeIn || ''} onChange={(e) => setEdit({ ...edit, madeIn: e.target.value })} />
                <textarea className={`${inputCls} col-span-2 md:col-span-3`} rows={2} value={edit.description || ''} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
                <div className="flex items-center gap-2">
                  <button onClick={saveEdit} className="px-4 py-2 bg-[#A65A6A] text-white text-sm rounded-lg">保存</button>
                  <button onClick={() => setEditId(null)} className="px-4 py-2 bg-gray-100 text-gray-600 text-sm rounded-lg">取消</button>
                </div>
              </div>
            </td></tr>
          ) : (
            <tr key={r.id} className="hover:bg-gray-50">
              <td className="px-5 py-3 font-medium text-gray-800">{r.name}</td>
              <td className="px-5 py-3">{r.nickname ? <span className="px-2 py-0.5 rounded-full text-xs bg-[#A65A6A]/10 text-[#A65A6A]">{r.nickname}</span> : '-'}</td>
              <td className="px-5 py-3 text-gray-500">{r.tagline || '-'}</td>
              <td className="px-5 py-3 text-gray-500 line-clamp-1 max-w-xs">{r.description}</td>
              <td className="px-5 py-3 text-right space-x-2">
                <button onClick={() => onToggle(r.id, r.isActive)} className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${r.isActive ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-200 text-gray-500 hover:bg-gray-300'}`} title={r.isActive ? '點擊下架' : '點擊上架'}>
                  {r.isActive ? '已上架' : '已下架'}
                </button>
                <button onClick={() => { setEditId(r.id); setEdit(r) }} className="p-1.5 text-[#A65A6A] hover:bg-rose-50 rounded"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => onDel(r.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ── 保健品 ── */
function SupplementTab({ rows, reload, onDel, onToggle }: { rows: WellnessSupplement[]; reload: () => void; onDel: (id: number) => void; onToggle: (id: number, current: boolean) => void }) {
  const [form, setForm] = useState({ name: '', nameEn: '', madeIn: '', description: '', sortOrder: 0 })
  const [editId, setEditId] = useState<number | null>(null)
  const [edit, setEdit] = useState<Partial<WellnessSupplement>>({})

  const add = async () => {
    if (!form.name.trim()) return alert('產品名為必填')
    await fetch('/api/aesthetics/supplements', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    setForm({ name: '', nameEn: '', madeIn: '', description: '', sortOrder: 0 }); reload()
  }
  const saveEdit = async () => {
    await fetch('/api/aesthetics/supplements', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editId, ...edit }) })
    setEditId(null); reload()
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-5 border-b border-gray-100 grid grid-cols-2 md:grid-cols-5 gap-3 bg-gray-50">
        <input className={inputCls} placeholder="產品名 *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className={inputCls} placeholder="英文名" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} />
        <input className={inputCls} placeholder="產地(台灣/日本)" value={form.madeIn} onChange={(e) => setForm({ ...form, madeIn: e.target.value })} />
        <input className={inputCls} placeholder="描述" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button onClick={add} className="inline-flex items-center justify-center gap-1 px-4 py-2 bg-[#A65A6A] text-white text-sm font-semibold rounded-lg hover:bg-[#8E4A59]"><Plus className="w-4 h-4" />新增</button>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-100">
          <tr className="text-left text-gray-600">
            <th className="px-5 py-3 font-semibold">產品</th><th className="px-5 py-3 font-semibold">產地</th><th className="px-5 py-3 font-semibold">描述</th><th className="px-5 py-3 font-semibold text-right">操作</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {rows.map((r) => editId === r.id ? (
            <tr key={r.id}><td colSpan={4} className="p-4 bg-rose-50/40">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <input className={inputCls} value={edit.name || ''} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
                <input className={inputCls} value={edit.nameEn || ''} onChange={(e) => setEdit({ ...edit, nameEn: e.target.value })} />
                <input className={inputCls} value={edit.madeIn || ''} onChange={(e) => setEdit({ ...edit, madeIn: e.target.value })} />
                <textarea className={`${inputCls} col-span-2 md:col-span-3`} rows={2} value={edit.description || ''} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
                <div className="flex items-center gap-2">
                  <button onClick={saveEdit} className="px-4 py-2 bg-[#A65A6A] text-white text-sm rounded-lg">保存</button>
                  <button onClick={() => setEditId(null)} className="px-4 py-2 bg-gray-100 text-gray-600 text-sm rounded-lg">取消</button>
                </div>
              </div>
            </td></tr>
          ) : (
            <tr key={r.id} className="hover:bg-gray-50">
              <td className="px-5 py-3 font-medium text-gray-800">{r.name}</td>
              <td className="px-5 py-3">{r.madeIn ? <span className="px-2 py-0.5 rounded-full text-xs bg-[#C9A84C]/15 text-[#8A6B2F]">{r.madeIn}</span> : '-'}</td>
              <td className="px-5 py-3 text-gray-500 line-clamp-1 max-w-xs">{r.description}</td>
              <td className="px-5 py-3 text-right space-x-2">
                <button onClick={() => onToggle(r.id, r.isActive)} className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${r.isActive ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-200 text-gray-500 hover:bg-gray-300'}`} title={r.isActive ? '點擊下架' : '點擊上架'}>
                  {r.isActive ? '已上架' : '已下架'}
                </button>
                <button onClick={() => { setEditId(r.id); setEdit(r) }} className="p-1.5 text-[#A65A6A] hover:bg-rose-50 rounded"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => onDel(r.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ── 預約 ── */
function AppointmentTab({ rows, onStatus }: { rows: AestheticAppointment[]; onStatus: (id: number, status: string) => void }) {
  const STATUS: Record<string, { label: string; cls: string }> = {
    pending: { label: '待跟進', cls: 'bg-amber-100 text-amber-700' },
    contacted: { label: '已聯絡', cls: 'bg-blue-100 text-blue-700' },
    closed: { label: '已關閉', cls: 'bg-gray-100 text-gray-500' },
  }
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {rows.length === 0 ? (
        <div className="p-12 text-center text-gray-400 text-sm">暫無預約</div>
      ) : (
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr className="text-left text-gray-600">
              <th className="px-5 py-3 font-semibold">姓名</th><th className="px-5 py-3 font-semibold">電話</th><th className="px-5 py-3 font-semibold">服務</th><th className="px-5 py-3 font-semibold">機構代碼</th><th className="px-5 py-3 font-semibold">意向</th><th className="px-5 py-3 font-semibold">時間</th><th className="px-5 py-3 font-semibold">狀態</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-5 py-3 font-medium text-gray-800">{r.name}</td>
                <td className="px-5 py-3 text-gray-500">{r.phone || '-'}</td>
                <td className="px-5 py-3 text-gray-500">{r.service || '-'}</td>
                <td className="px-5 py-3 text-gray-500">{r.referralOrg || '-'}{r.referralName ? <span className="text-[#A65A6A]"> · {r.referralName}</span> : null}</td>
                <td className="px-5 py-3 text-gray-500 line-clamp-1 max-w-xs">{r.interest || r.message || '-'}</td>
                <td className="px-5 py-3 text-gray-400">{new Date(r.createdAt).toLocaleString('zh-HK')}</td>
                <td className="px-5 py-3">
                  <select
                    value={r.status}
                    onChange={(e) => onStatus(r.id, e.target.value)}
                    className="px-2 py-1 rounded-lg text-xs border border-gray-200 focus:outline-none"
                  >
                    {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

/* ── 合作採購 ── */
function ProcurementTab({ rows, onStatus }: { rows: ProcurementInquiry[]; onStatus: (id: number, status: string) => void }) {
  const STATUS: Record<string, { label: string; cls: string }> = {
    pending: { label: '待報價', cls: 'bg-amber-100 text-amber-700' },
    quoted: { label: '已報價', cls: 'bg-blue-100 text-blue-700' },
    closed: { label: '已關閉', cls: 'bg-gray-100 text-gray-500' },
  }
  const CAT: Record<string, string> = { product: '醫美產品', package: '權益包', mixed: '混合' }
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {rows.length === 0 ? (
        <div className="p-12 text-center text-gray-400 text-sm">暫無採購詢價</div>
      ) : (
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr className="text-left text-gray-600">
              <th className="px-5 py-3 font-semibold">公司</th><th className="px-5 py-3 font-semibold">聯絡人</th><th className="px-5 py-3 font-semibold">類別</th><th className="px-5 py-3 font-semibold">機構代碼</th><th className="px-5 py-3 font-semibold">採購明細</th><th className="px-5 py-3 font-semibold">時間</th><th className="px-5 py-3 font-semibold">狀態</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-5 py-3 font-medium text-gray-800">{r.companyName}</td>
                <td className="px-5 py-3 text-gray-500">{r.contactName}{r.phone ? <span className="block text-xs text-gray-400">{r.phone}</span> : ''}</td>
                <td className="px-5 py-3"><span className="px-2 py-0.5 rounded-full text-xs bg-[#A65A6A]/10 text-[#A65A6A]">{CAT[r.category] || r.category}</span></td>
                <td className="px-5 py-3 text-gray-500">{r.referralOrg || '-'}{r.referralName ? <span className="text-[#A65A6A]"> · {r.referralName}</span> : null}</td>
                <td className="px-5 py-3 text-gray-500 line-clamp-2 max-w-sm">{r.items}{r.quantity ? <span className="text-xs text-gray-400">（{r.quantity}）</span> : ''}</td>
                <td className="px-5 py-3 text-gray-400">{new Date(r.createdAt).toLocaleString('zh-HK')}</td>
                <td className="px-5 py-3">
                  <select value={r.status} onChange={(e) => onStatus(r.id, e.target.value)} className="px-2 py-1 rounded-lg text-xs border border-gray-200 focus:outline-none">
                    {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

/* ── 推薦機構 ── */
function ReferralPartnerTab({ rows, reload, onDel, onToggle, onAdded }: { rows: ReferralPartner[]; reload: () => void; onDel: (id: number) => void; onToggle: (id: number, current: boolean) => void; onAdded: (item: ReferralPartner) => void }) {
  const [form, setForm] = useState({ name: '', code: '', sortOrder: 0 })
  const [editId, setEditId] = useState<number | null>(null)
  const [edit, setEdit] = useState<Partial<ReferralPartner>>({})

  const add = async () => {
    if (!form.name.trim()) return alert('機構名為必填')
    const row = await fetch('/api/referral-partners', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) }).then((r) => r.json())
    if (row.error) return alert(row.error)
    setForm({ name: '', code: '', sortOrder: 0 }); onAdded(row); reload()
  }
  const saveEdit = async () => {
    await fetch('/api/referral-partners', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editId, ...edit }) })
    setEditId(null); reload()
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-5 border-b border-gray-100 flex flex-wrap gap-3 bg-gray-50">
        <input className={`${inputCls} max-w-xs`} placeholder="推薦機構名稱 *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className={`${inputCls} max-w-[180px] font-mono`} placeholder="機構代碼（選填）" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
        <button onClick={add} className="inline-flex items-center justify-center gap-1 px-4 py-2 bg-[#A65A6A] text-white text-sm font-semibold rounded-lg hover:bg-[#8E4A59] shrink-0"><Plus className="w-4 h-4" />新增</button>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-100">
          <tr className="text-left text-gray-600">
            <th className="px-5 py-3 font-semibold">機構名稱</th><th className="px-5 py-3 font-semibold">機構代碼</th><th className="px-5 py-3 font-semibold text-right">操作</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {rows.map((r) => editId === r.id ? (
            <tr key={r.id}><td colSpan={3} className="p-4 bg-rose-50/40">
              <div className="flex flex-wrap items-center gap-3">
                <input className={`${inputCls} max-w-xs`} value={edit.name || ''} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
                <input className={`${inputCls} max-w-[180px] font-mono`} value={edit.code || ''} onChange={(e) => setEdit({ ...edit, code: e.target.value })} />
                <button onClick={saveEdit} className="px-4 py-2 bg-[#A65A6A] text-white text-sm rounded-lg">保存</button>
                <button onClick={() => setEditId(null)} className="px-4 py-2 bg-gray-100 text-gray-600 text-sm rounded-lg">取消</button>
              </div>
            </td></tr>
          ) : (
            <tr key={r.id} className="hover:bg-gray-50">
              <td className="px-5 py-3 font-medium text-gray-800">{r.name}</td>
              <td className="px-5 py-3">{r.code ? <span className="font-mono text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">{r.code}</span> : '-'}</td>
              <td className="px-5 py-3 text-right space-x-2">
                <button onClick={() => onToggle(r.id, r.isActive)} className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${r.isActive ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-200 text-gray-500 hover:bg-gray-300'}`}>{r.isActive ? '已啟用' : '已停用'}</button>
                <button onClick={() => { setEditId(r.id); setEdit(r) }} className="p-1.5 text-[#A65A6A] hover:bg-rose-50 rounded"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => onDel(r.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
