'use client'

import { useEffect, useState } from 'react'

interface Log {
  id: number
  action: string
  ip: string | null
  userAgent: string | null
  createdAt: string
  partnerAccount: { email: string; companyName: string }
}

const ACTION_LABEL: Record<string, string> = { login: '登录', view: '查看', download: '下载' }

export default function ComplianceLogsPage() {
  const [logs, setLogs] = useState<Log[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/compliance-logs')
      .then((r) => r.json())
      .then((d) => { setLogs(d); setLoading(false) })
  }, [])

  if (loading) return <div className="text-gray-500">加载中...</div>

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">访问审计日志</h2>
        <p className="text-sm text-gray-500 mt-1">最近 {logs.length} 条访问记录 · 满足「可审计谁看过」合规需求</p>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-brand-navy text-white text-left">
              <th className="px-4 py-2.5 font-semibold">时间</th>
              <th className="px-4 py-2.5 font-semibold">公司</th>
              <th className="px-4 py-2.5 font-semibold">邮箱</th>
              <th className="px-4 py-2.5 font-semibold">动作</th>
              <th className="px-4 py-2.5 font-semibold">IP</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="border-t border-gray-100">
                <td className="px-4 py-3 text-gray-600 text-[12px] whitespace-nowrap">{new Date(l.createdAt).toLocaleString('zh-CN')}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{l.partnerAccount.companyName}</td>
                <td className="px-4 py-3 text-gray-600">{l.partnerAccount.email}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 rounded-full text-[11px] bg-blue-50 text-blue-700">{ACTION_LABEL[l.action] || l.action}</span>
                </td>
                <td className="px-4 py-3 text-gray-500 text-[12px]">{l.ip || '—'}</td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">暂无访问记录</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
