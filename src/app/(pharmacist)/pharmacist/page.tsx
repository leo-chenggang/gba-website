import { redirect } from 'next/navigation'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import { getPharmacistSession } from '@/lib/pharmacist-auth'

export const dynamic = 'force-dynamic'

const STATUS_STYLE: Record<string, string> = {
  PENDING_TRIAGE: 'bg-blue-50 text-blue-700 border-blue-200',
  OPEN: 'bg-blue-50 text-blue-700 border-blue-200',
  IN_PROGRESS: 'bg-amber-50 text-amber-700 border-amber-200',
  RESOLVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
}

const STATUS_LABEL: Record<string, string> = {
  PENDING_TRIAGE: '待接单',
  OPEN: '待接单',
  IN_PROGRESS: '审核中',
  RESOLVED: '已签发',
  REJECTED: '已退回',
}

const MODE_LABEL: Record<string, string> = { doctor: '医生', patient: '患者' }

export default async function PharmacistPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const session = await getPharmacistSession()
  if (!session) redirect('/pharmacist/login')

  const { status } = await searchParams
  const where = status
    ? { status }
    : { status: { notIn: ['RESOLVED', 'CLOSED', 'REJECTED'] } }

  const tickets = await prisma.consultationTicket.findMany({
    where,
    orderBy: [{ slaDueAt: 'asc' }, { createdAt: 'desc' }],
    take: 100,
  })

  const title = status ? STATUS_LABEL[status] || status : '待处理工单'

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">{title}</h1>
          <p className="text-sm text-gray-500 mt-0.5">共 {tickets.length} 条工单 · SLA 10 分钟</p>
        </div>
      </div>

      {tickets.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
          暂无工单
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left text-xs text-gray-500">
                <th className="px-4 py-3 font-medium">工单号</th>
                <th className="px-4 py-3 font-medium">角色</th>
                <th className="px-4 py-3 font-medium">分诊级别</th>
                <th className="px-4 py-3 font-medium">状态</th>
                <th className="px-4 py-3 font-medium">SLA 到期</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.ticketNo} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs text-gray-700">{t.ticketNo}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{MODE_LABEL[t.conversationMode] || t.conversationMode}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full border font-semibold ${t.triageLevel === 'L3' ? 'bg-red-50 text-red-700 border-red-200' : t.triageLevel === 'L2' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
                      {t.triageLevel || 'L1'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_STYLE[t.status] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                      {STATUS_LABEL[t.status] || t.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500 tabular-nums">
                    {t.slaDueAt ? new Date(t.slaDueAt).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/pharmacist/tickets/${t.ticketNo}`} className="text-xs font-semibold text-pharmacist-accent hover:underline">
                      查看详情 →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
