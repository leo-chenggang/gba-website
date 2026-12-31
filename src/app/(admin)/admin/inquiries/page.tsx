'use client'

import { useEffect, useState, useCallback } from 'react'
import { ClipboardList } from 'lucide-react'

// 權益包服務意向登記管理（後台查看 C 端患者意向線索 + 狀態跟進）
// 狀態流轉：pending（待聯繫）→ contacted（已聯繫）→ referred（已轉介）/ closed（已關閉）

interface Inquiry {
  id: number
  name: string
  phone: string | null
  city: string | null
  serviceInterest: string | null
  period: string | null
  familyHelp: boolean
  healthConcern: string | null
  hasRecords: boolean | null
  referralOrg: string
  referralName: string | null
  status: string
  createdAt: string
}

const STATUS: Record<string, { label: string; cls: string }> = {
  pending: { label: '待聯繫', cls: 'bg-amber-100 text-amber-700' },
  contacted: { label: '已聯繫', cls: 'bg-blue-100 text-blue-700' },
  referred: { label: '已轉介', cls: 'bg-purple-100 text-purple-700' },
  closed: { label: '已關閉', cls: 'bg-gray-100 text-gray-500' },
}

export default function InquiriesAdminPage() {
  const [list, setList] = useState<Inquiry[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetch('/api/rights/inquiries', { cache: 'no-store' }).then((r) => r.json())
      setList(data || [])
    } catch { /* 忽略加載錯誤 */ }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const updateStatus = async (id: number, status: string) => {
    await fetch('/api/rights/inquiries', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) })
    load()
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">權益包意向登記</h2>
        <p className="text-sm text-gray-500 mt-1">C 端患者服務意向線索（非訂單、非診療）· 前台 /rights 提交 · 機構代碼溯源</p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">加載中...</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {list.length === 0 ? (
            <div className="p-12 text-center text-gray-400 text-sm">
              <ClipboardList className="w-10 h-10 mx-auto mb-3 opacity-40" />
              暫無意向登記
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr className="text-left text-gray-600">
                  <th className="px-5 py-3 font-semibold">姓名</th><th className="px-5 py-3 font-semibold">電話</th><th className="px-5 py-3 font-semibold">城市</th><th className="px-5 py-3 font-semibold">服務方向</th><th className="px-5 py-3 font-semibold">週期</th><th className="px-5 py-3 font-semibold">機構代碼</th><th className="px-5 py-3 font-semibold">健康問題</th><th className="px-5 py-3 font-semibold">時間</th><th className="px-5 py-3 font-semibold">狀態</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {list.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3 font-medium text-gray-800">{r.name}{r.familyHelp ? <span className="text-xs text-brand-gold ml-1">家人代詢</span> : null}</td>
                    <td className="px-5 py-3 text-gray-500">{r.phone || '-'}</td>
                    <td className="px-5 py-3 text-gray-500">{r.city || '-'}</td>
                    <td className="px-5 py-3 text-gray-500">{r.serviceInterest || '-'}</td>
                    <td className="px-5 py-3 text-gray-500">{r.period || '-'}</td>
                    <td className="px-5 py-3"><span className="font-mono text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">{r.referralOrg}</span>{r.referralName ? <span className="text-brand-gold text-xs ml-1"> · {r.referralName}</span> : null}</td>
                    <td className="px-5 py-3 text-gray-500 line-clamp-1 max-w-xs">{r.healthConcern || '-'}</td>
                    <td className="px-5 py-3 text-gray-400">{new Date(r.createdAt).toLocaleString('zh-HK')}</td>
                    <td className="px-5 py-3">
                      <select value={r.status} onChange={(e) => updateStatus(r.id, e.target.value)} className="px-2 py-1 rounded-lg text-xs border border-gray-200 focus:outline-none">
                        {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                      </select>
                    </td>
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
