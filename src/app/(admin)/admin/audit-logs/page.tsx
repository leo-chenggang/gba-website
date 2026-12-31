import { redirect } from 'next/navigation'
import prisma from '@/lib/prisma'
import { getAdminSession } from '@/lib/auth'

export const dynamic = 'force-dynamic'

// 后台操作审计日志（04 §一 RBAC：SUPER_ADMIN/ADMIN/AUDITOR 只读）
const ACTION_LABEL: Record<string, string> = {
  CREATE: '创建',
  UPDATE: '更新',
  DELETE: '删除',
  SOFT_DELETE: '软删除',
  RESTORE: '恢复',
  PUBLISH: '发布',
  UNPUBLISH: '下架',
  EXPORT: '导出',
  LOGIN: '登录',
  LOGIN_FAIL: '登录失败',
  PASSWORD_CHANGE: '改密',
  VIEW_PII: '查看PII',
  KNOWLEDGE_REBUILD: '知识重建',
  EVAL_RUN: '评测执行',
}

export default async function AuditLogsPage() {
  const session = await getAdminSession()
  if (!session || !['SUPER_ADMIN', 'ADMIN', 'AUDITOR'].includes(session.role)) {
    redirect('/login')
  }

  const logs = await prisma.adminAuditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 200,
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-1">操作审计日志</h1>
      <p className="text-sm text-gray-500 mb-6">
        最近 {logs.length} 条后台操作记录（不可篡改）· 仅 SUPER_ADMIN / ADMIN / AUDITOR 可查看
      </p>

      {logs.length === 0 ? (
        <div className="text-center py-16 text-gray-400">暂无审计记录</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left text-xs text-gray-500 uppercase">
                <th className="px-4 py-3 font-medium">时间</th>
                <th className="px-4 py-3 font-medium">操作者</th>
                <th className="px-4 py-3 font-medium">角色</th>
                <th className="px-4 py-3 font-medium">动作</th>
                <th className="px-4 py-3 font-medium">资源</th>
                <th className="px-4 py-3 font-medium">状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString('zh-HK')}
                  </td>
                  <td className="px-4 py-3 text-gray-800">{log.actorEmail || log.actorId}</td>
                  <td className="px-4 py-3 text-gray-500">{log.actorRole}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex px-2 py-0.5 rounded text-xs font-medium bg-brand-navy/5 text-brand-navy">
                      {ACTION_LABEL[log.action] || log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {log.resourceType}
                    {log.resourceId ? <span className="text-gray-400"> · {log.resourceId}</span> : null}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs ${log.status === 'SUCCESS' ? 'text-green-600' : log.status === 'DENIED' ? 'text-red-600' : 'text-amber-600'}`}>
                      {log.status}
                    </span>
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
