import { redirect } from 'next/navigation'
import prisma from '@/lib/prisma'
import { getAdminSession } from '@/lib/auth'
import RestoreButton from './RestoreButton'

export const dynamic = 'force-dynamic'

// 回收站（04 §3.2）：软删除记录保留 30 天，可一键恢复（恢复时重新执行 RAG 同步）
export default async function TrashPage() {
  const session = await getAdminSession()
  if (!session || !['SUPER_ADMIN', 'ADMIN'].includes(session.role)) {
    redirect('/login')
  }

  const [families, skus] = await Promise.all([
    prisma.drugFamily.findMany({ where: { deletedAt: { not: null } }, orderBy: { updatedAt: 'desc' } }),
    prisma.rightsSku.findMany({ where: { deletedAt: { not: null } }, orderBy: { updatedAt: 'desc' } }),
  ])

  const total = families.length + skus.length

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-1">回收站</h1>
      <p className="text-sm text-gray-500 mb-6">
        共 {total} 条已删除记录 · 保留 30 天后物理清理 · 仅 SUPER_ADMIN / ADMIN 可恢复
      </p>

      {total === 0 ? (
        <div className="text-center py-16 text-gray-400">回收站为空</div>
      ) : (
        <div className="space-y-6">
          {families.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-4 py-3 bg-gray-50 text-sm font-semibold text-gray-600">药品家族（{families.length}）</div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-500 uppercase border-b border-gray-100">
                    <th className="px-4 py-2 font-medium">通用名</th>
                    <th className="px-4 py-2 font-medium">港版药名</th>
                    <th className="px-4 py-2 font-medium">删除时间</th>
                    <th className="px-4 py-2 font-medium">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {families.map((f) => (
                    <tr key={f.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-800">{f.genericName}</td>
                      <td className="px-4 py-3 text-gray-600">{f.hkBrandName}</td>
                      <td className="px-4 py-3 text-gray-500">{f.deletedAt ? new Date(f.deletedAt).toLocaleString('zh-HK') : ''}</td>
                      <td className="px-4 py-3"><RestoreButton resourceType="DrugFamily" id={f.id} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {skus.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-4 py-3 bg-gray-50 text-sm font-semibold text-gray-600">权益包 SKU（{skus.length}）</div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-500 uppercase border-b border-gray-100">
                    <th className="px-4 py-2 font-medium">SKU 编码</th>
                    <th className="px-4 py-2 font-medium">层级/周期</th>
                    <th className="px-4 py-2 font-medium">删除时间</th>
                    <th className="px-4 py-2 font-medium">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {skus.map((s) => (
                    <tr key={s.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-800">{s.code}</td>
                      <td className="px-4 py-3 text-gray-600">{s.tier} / {s.period}</td>
                      <td className="px-4 py-3 text-gray-500">{s.deletedAt ? new Date(s.deletedAt).toLocaleString('zh-HK') : ''}</td>
                      <td className="px-4 py-3"><RestoreButton resourceType="RightsSku" id={s.id} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
