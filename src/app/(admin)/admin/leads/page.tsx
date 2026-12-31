'use client'

import { useEffect, useState, useCallback } from 'react'
import { Download, Mail, CalendarCheck, Handshake, ClipboardList } from 'lucide-react'

// 联络信息中心 —— 4 个联络入口的统一查看 + Excel 集成导出
// 逆向方法論（CRM 線索中心）：所有渠道線索統一匯聚、帶來源標識、統一列表 + 一鍵導出

type Tab = 'contact' | 'appointment' | 'procurement' | 'inquiry'

interface Contact { id: number; name: string; email: string; message: string; referralOrg: string | null; referralName: string | null; read: boolean; createdAt: string }
interface Appointment { id: number; name: string; phone: string | null; service: string | null; interest: string | null; message: string | null; referralOrg: string | null; referralName: string | null; status: string; createdAt: string }
interface Procurement { id: number; companyName: string; contactName: string; phone: string | null; category: string; items: string; referralOrg: string | null; referralName: string | null; status: string; createdAt: string }
interface Inquiry { id: number; name: string; phone: string | null; city: string | null; serviceInterest: string | null; period: string | null; referralOrg: string; referralName: string | null; status: string; createdAt: string }

const TABS: { key: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'contact', label: '联系我们', icon: Mail },
  { key: 'appointment', label: '预约咨询', icon: CalendarCheck },
  { key: 'procurement', label: '合作方采购', icon: Handshake },
  { key: 'inquiry', label: '权益包意向登记', icon: ClipboardList },
]

const STATUS_APPT: Record<string, string> = { pending: '待跟進', contacted: '已聯絡', closed: '已關閉' }
const STATUS_PROC: Record<string, string> = { pending: '待報價', quoted: '已報價', closed: '已關閉' }
const STATUS_INQ: Record<string, string> = { pending: '待聯繫', contacted: '已聯繫', referred: '已轉介', closed: '已關閉' }

export default function LeadsAdminPage() {
  const [tab, setTab] = useState<Tab>('contact')
  const [contacts, setContacts] = useState<Contact[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [procurements, setProcurements] = useState<Procurement[]>([])
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [c, a, p, i] = await Promise.all([
        fetch('/api/contact', { cache: 'no-store' }).then((r) => r.json()),
        fetch('/api/aesthetics/appointments', { cache: 'no-store' }).then((r) => r.json()),
        fetch('/api/procurement', { cache: 'no-store' }).then((r) => r.json()),
        fetch('/api/rights/inquiries', { cache: 'no-store' }).then((r) => r.json()),
      ])
      setContacts(c || []); setAppointments(a || []); setProcurements(p || []); setInquiries(i || [])
    } catch { /* 忽略加載錯誤 */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const updateStatus = async (id: number, status: string) => {
    await fetch('/api/aesthetics/appointments', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) })
    load()
  }
  const updateProcStatus = async (id: number, status: string) => {
    await fetch('/api/procurement', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) })
    load()
  }
  const updateInqStatus = async (id: number, status: string) => {
    await fetch('/api/rights/inquiries', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) })
    load()
  }
  const markRead = async (id: number) => {
    await fetch('/api/contact', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, read: true }) })
    load()
  }

  const total = contacts.length + appointments.length + procurements.length + inquiries.length

  const th = 'px-4 py-3 font-semibold text-left'
  const td = 'px-4 py-3 text-gray-500'

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">联络信息中心</h2>
          <p className="text-sm text-gray-500 mt-1">统一查看所有联络入口提交信息（共 {total} 条）· 支持按入口分模块导出 Excel</p>
        </div>
        <a
          href="/api/leads/export"
          download
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors"
        >
          <Download className="w-4 h-4" />导出 Excel（4 模块集成）
        </a>
      </div>

      {/* 来源 Tab */}
      <div className="flex flex-wrap gap-2 mb-6">
        {TABS.map((t) => {
          const Icon = t.icon
          const count = t.key === 'contact' ? contacts.length : t.key === 'appointment' ? appointments.length : t.key === 'procurement' ? procurements.length : inquiries.length
          return (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === t.key ? 'bg-brand-navy text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
              <Icon className="w-4 h-4" />{t.label}<span className="text-xs opacity-70">({count})</span>
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">加載中...</div>
      ) : tab === 'contact' ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {contacts.length === 0 ? <div className="p-12 text-center text-gray-400 text-sm">暂无联系我们提交</div> : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100 text-gray-600"><tr>
                <th className={th}>姓名</th><th className={th}>邮箱</th><th className={th}>留言</th><th className={th}>机构代码</th><th className={th}>推荐人</th><th className={th}>时间</th><th className={th}>操作</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-50">
                {contacts.map((r) => (
                  <tr key={r.id} className={`hover:bg-gray-50 ${!r.read ? 'bg-blue-50/40' : ''}`}>
                    <td className="px-4 py-3 font-medium text-gray-800">
                      {r.name}
                      {!r.read && <span className="ml-2 px-1.5 py-0.5 bg-brand-blue text-white text-[10px] rounded-full">新</span>}
                    </td>
                    <td className={td}>{r.email}</td>
                    <td className={`${td} line-clamp-2 max-w-sm`}>{r.message}</td>
                    <td className="px-4 py-3"><span className="font-mono text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">{r.referralOrg || '-'}</span></td>
                    <td className={td}>{r.referralName || '-'}</td>
                    <td className="px-4 py-3 text-gray-400">{new Date(r.createdAt).toLocaleString('zh-HK')}</td>
                    <td className="px-4 py-3">{!r.read && <button onClick={() => markRead(r.id)} className="px-2 py-1 text-xs text-brand-blue hover:bg-blue-50 rounded">标记已读</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : tab === 'appointment' ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {appointments.length === 0 ? <div className="p-12 text-center text-gray-400 text-sm">暂无预约咨询</div> : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100 text-gray-600"><tr>
                <th className={th}>姓名</th><th className={th}>电话</th><th className={th}>服务</th><th className={th}>意向</th><th className={th}>机构代码</th><th className={th}>时间</th><th className={th}>状态</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-50">
                {appointments.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">{r.name}</td>
                    <td className={td}>{r.phone || '-'}</td>
                    <td className={td}>{r.service || '-'}</td>
                    <td className={`${td} line-clamp-1 max-w-xs`}>{r.interest || r.message || '-'}</td>
                    <td className="px-4 py-3"><span className="font-mono text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">{r.referralOrg || '-'}</span></td>
                    <td className="px-4 py-3 text-gray-400">{new Date(r.createdAt).toLocaleString('zh-HK')}</td>
                    <td className="px-4 py-3"><select value={r.status} onChange={(e) => updateStatus(r.id, e.target.value)} className="px-2 py-1 rounded-lg text-xs border border-gray-200">{Object.entries(STATUS_APPT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : tab === 'procurement' ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {procurements.length === 0 ? <div className="p-12 text-center text-gray-400 text-sm">暂无合作方采购</div> : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100 text-gray-600"><tr>
                <th className={th}>公司</th><th className={th}>联系人</th><th className={th}>类别</th><th className={th}>采购明细</th><th className={th}>机构代码</th><th className={th}>时间</th><th className={th}>状态</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-50">
                {procurements.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">{r.companyName}</td>
                    <td className={td}>{r.contactName}</td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full text-xs bg-aesthetics-rose/10 text-aesthetics-rose">{r.category}</span></td>
                    <td className={`${td} line-clamp-2 max-w-sm`}>{r.items}</td>
                    <td className="px-4 py-3"><span className="font-mono text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">{r.referralOrg || '-'}</span></td>
                    <td className="px-4 py-3 text-gray-400">{new Date(r.createdAt).toLocaleString('zh-HK')}</td>
                    <td className="px-4 py-3"><select value={r.status} onChange={(e) => updateProcStatus(r.id, e.target.value)} className="px-2 py-1 rounded-lg text-xs border border-gray-200">{Object.entries(STATUS_PROC).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {inquiries.length === 0 ? <div className="p-12 text-center text-gray-400 text-sm">暂无权益包意向登记</div> : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100 text-gray-600"><tr>
                <th className={th}>姓名</th><th className={th}>电话</th><th className={th}>城市</th><th className={th}>服务方向</th><th className={th}>周期</th><th className={th}>机构代码</th><th className={th}>时间</th><th className={th}>状态</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-50">
                {inquiries.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">{r.name}</td>
                    <td className={td}>{r.phone || '-'}</td>
                    <td className={td}>{r.city || '-'}</td>
                    <td className={td}>{r.serviceInterest || '-'}</td>
                    <td className={td}>{r.period || '-'}</td>
                    <td className="px-4 py-3"><span className="font-mono text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">{r.referralOrg}</span>{r.referralName ? <span className="text-brand-gold text-xs ml-1"> · {r.referralName}</span> : null}</td>
                    <td className="px-4 py-3 text-gray-400">{new Date(r.createdAt).toLocaleString('zh-HK')}</td>
                    <td className="px-4 py-3"><select value={r.status} onChange={(e) => updateInqStatus(r.id, e.target.value)} className="px-2 py-1 rounded-lg text-xs border border-gray-200">{Object.entries(STATUS_INQ).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  )
}
