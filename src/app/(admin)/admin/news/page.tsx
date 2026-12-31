import prisma from '@/lib/prisma'
import Link from 'next/link'
import RestoreNewsButton from '@/components/admin/RestoreNewsButton'
import { Newspaper } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function NewsListPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; deleted?: string }>
}) {
  const { category, deleted } = await searchParams
  const showDeleted = deleted === '1'

  const where = {
    isActive: !showDeleted,
    ...(category && category !== '全部' ? { category } : {}),
  }

  const articles = await prisma.newsArticle.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  })

  // 动态提取分类（数据驱动）
  const allCategories = await prisma.newsArticle.findMany({
    where: { isActive: true },
    select: { category: true },
    distinct: ['category'],
  })
  const categories = ['全部', ...allCategories.map((c) => c.category)]

  return (
    <div>
      {/* 页头 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">新闻管理</h2>
          <p className="text-sm text-gray-500 mt-1">共 {articles.length} 篇文章{showDeleted ? '（已删除）' : ''}</p>
        </div>
        <Link
          href="/admin/news/new"
          className="px-4 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors"
        >
          + 发布新闻
        </Link>
      </div>

      {/* 状态标签（全部 / 已删除） */}
      <div className="flex flex-wrap gap-2 mb-3">
        <Link
          href="/admin/news"
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
            !showDeleted ? 'bg-brand-navy text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-brand-navy'
          }`}
        >
          全部文章
        </Link>
        <Link
          href="/admin/news?deleted=1"
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
            showDeleted ? 'bg-red-500 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-red-400 hover:text-red-500'
          }`}
        >
          🗑 已删除
        </Link>
      </div>

      {/* 分类筛选（仅"全部文章"时显示） */}
      {!showDeleted && (
        <div className="flex flex-wrap gap-2 mb-4">
          {categories.map((cat) => (
            <Link
              key={cat}
              href={cat === '全部' ? '/admin/news' : `/admin/news?category=${encodeURIComponent(cat)}`}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                (category || '全部') === cat
                  ? 'bg-brand-navy text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-brand-navy hover:text-brand-navy'
              }`}
            >
              {cat}
            </Link>
          ))}
        </div>
      )}

      {/* 列表 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {articles.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Newspaper className="w-10 h-10 mb-3 mx-auto text-gray-300" />
            <p className="text-sm">{showDeleted ? '回收站为空' : '暂无新闻，点击右上角发布第一篇'}</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 font-semibold text-gray-600 w-20">封面</th>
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
                  <td className="px-5 py-3">
                    {a.coverImageUrl ? (
                      <img src={a.coverImageUrl} alt={a.title} loading="lazy"
                        className="w-14 h-10 rounded object-cover bg-gray-50" />
                    ) : (
                      <div className="w-14 h-10 rounded bg-gray-50 flex items-center justify-center text-gray-300"><Newspaper className="w-5 h-5" /></div>
                    )}
                  </td>
                  <td className="px-5 py-3 font-medium text-gray-800 max-w-xs truncate">{a.title}</td>
                  <td className="px-5 py-3 text-gray-500">{a.category || '—'}</td>
                  <td className="px-5 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      !a.isActive ? 'bg-red-50 text-red-600'
                        : a.published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {!a.isActive ? '已删除' : a.published ? '已发布' : '草稿'}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-500">
                    {new Date(a.createdAt).toLocaleDateString('zh-CN')}
                  </td>
                  <td className="px-5 py-3 text-right">
                    {showDeleted ? (
                      <RestoreNewsButton id={a.id} />
                    ) : (
                      <Link href={`/admin/news/${a.id}`} className="text-brand-blue hover:underline font-medium">
                        编辑
                      </Link>
                    )}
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
