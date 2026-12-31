import prisma from '@/lib/prisma'
import Link from 'next/link'
import { Newspaper } from 'lucide-react'

export default async function DashboardPage() {
  const [newsCount, teamCount, partnerCount, mediaCount] = await Promise.all([
    prisma.newsArticle.count(),
    prisma.teamMember.count(),
    prisma.partner.count(),
    prisma.mediaFile.count(),
  ])

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">仪表盘</h2>
        <p className="text-sm text-gray-500 mt-1">网站内容概览</p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Link href="/admin/news"
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md hover:border-brand-navy/20 transition-all"
        >
          <Newspaper className="w-7 h-7 mb-1 text-brand-navy" />
          <p className="text-2xl font-bold text-gray-800">{newsCount}</p>
          <p className="text-sm text-gray-500">新闻文章</p>
        </Link>
        <Link href="/admin/team"
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md hover:border-brand-navy/20 transition-all"
        >
          <p className="text-3xl mb-1">👥</p>
          <p className="text-2xl font-bold text-gray-800">{teamCount}</p>
          <p className="text-sm text-gray-500">团队成员</p>
        </Link>
        <Link href="/admin/partners"
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md hover:border-brand-navy/20 transition-all"
        >
          <p className="text-3xl mb-1">🤝</p>
          <p className="text-2xl font-bold text-gray-800">{partnerCount}</p>
          <p className="text-sm text-gray-500">合作伙伴</p>
        </Link>
        <Link href="/admin/media"
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md hover:border-brand-navy/20 transition-all"
        >
          <p className="text-3xl mb-1">🖼️</p>
          <p className="text-2xl font-bold text-gray-800">{mediaCount}</p>
          <p className="text-sm text-gray-500">媒体文件</p>
        </Link>
      </div>

      {/* 快捷操作 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">快捷操作</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Link href="/admin/news/new"
            className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-lg hover:bg-brand-navy/5 transition-colors text-sm text-gray-700"
          >
            <span>✏️</span> 发布新闻
          </Link>
          <Link href="/admin/team/new"
            className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-lg hover:bg-brand-navy/5 transition-colors text-sm text-gray-700"
          >
            <span>👤</span> 添加成员
          </Link>
          <Link href="/admin/media"
            className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-lg hover:bg-brand-navy/5 transition-colors text-sm text-gray-700"
          >
            <span>📤</span> 上传媒体
          </Link>
          <Link href="/admin/settings"
            className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-lg hover:bg-brand-navy/5 transition-colors text-sm text-gray-700"
          >
            <span>⚙️</span> 全局设置
          </Link>
        </div>
      </div>
    </div>
  )
}
