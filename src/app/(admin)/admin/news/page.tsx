import prisma from '@/lib/prisma'
import Link from 'next/link'

export default async function NewsListPage() {
  const articles = await prisma.newsArticle.findMany({
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      {/* 页头 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">新闻管理</h2>
          <p className="text-sm text-gray-500 mt-1">共 {articles.length} 篇文章</p>
        </div>
        <Link
          href="/admin/news/new"
          className="px-4 py-2 bg-[#0A2647] text-white text-sm font-semibold rounded-lg hover:bg-[#0d3060] transition-colors"
        >
          + 发布新闻
        </Link>
      </div>

      {/* 列表 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {articles.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">📰</p>
            <p className="text-sm">暂无新闻，点击右上角发布第一篇</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">标题</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">分类</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">状态</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">发布时间</th>
                <th className="text-right px-5 py-3 font-semibold text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {articles.map((a) => (
                <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4 font-medium text-gray-800 max-w-xs truncate">{a.title}</td>
                  <td className="px-5 py-4 text-gray-500">{a.category || '—'}</td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      a.published
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}>
                      {a.published ? '已发布' : '草稿'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-gray-500">
                    {new Date(a.createdAt).toLocaleDateString('zh-CN')}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/admin/news/${a.id}`}
                      className="text-[#1E6FBF] hover:underline font-medium"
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
