import prisma from '@/lib/prisma'
import Link from 'next/link'

const categoryLabel: Record<string, string> = {
  medical:    '医疗团队',
  management: '管理团队',
  advisors:   '顾问团队',
}

export default async function TeamListPage() {
  const members = await prisma.teamMember.findMany({
    orderBy: { sortOrder: 'asc' },
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">团队管理</h2>
          <p className="text-sm text-gray-500 mt-1">共 {members.length} 位成员</p>
        </div>
        <Link
          href="/admin/team/new"
          className="px-4 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors"
        >
          + 添加成员
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {members.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">👥</p>
            <p className="text-sm">暂无成员，点击右上角添加</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 font-semibold text-gray-600 w-16">照片</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">姓名</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">职位</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">分类</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">排序</th>
                <th className="text-right px-5 py-3 font-semibold text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {members.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3">
                    <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden flex items-center justify-center">
                      {m.photoUrl ? (
                        <img src={m.photoUrl} alt={m.name} className="max-w-full max-h-full object-contain" />
                      ) : (
                        <span className="text-gray-400 text-lg">👤</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4 font-medium text-gray-800">{m.name}</td>
                  <td className="px-5 py-4 text-gray-500">{m.title}</td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                      {categoryLabel[m.category || ''] || m.category || '—'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-gray-500">{m.sortOrder}</td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/admin/team/${m.id}`}
                      className="text-brand-blue hover:underline font-medium"
                    >
                      编辑
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
