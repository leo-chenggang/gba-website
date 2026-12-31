'use client'

import Link from 'next/link'

const items = [
  { href: '/admin/compliance/accounts', icon: '👥', title: '授权账号管理', desc: '创建/编辑/禁用合作方账号，发放授权码' },
  { href: '/admin/compliance/logs', icon: '📊', title: '访问审计日志', desc: '查看谁在何时登录、查看了合规资料' },
  { href: '/admin/compliance/documents', icon: '📄', title: '证明文件管理', desc: '上传/替换/删除资质证明文件（图片+PDF）' },
  { href: '/admin/compliance/sections', icon: '✏️', title: '章节内容编辑', desc: '调整各章节结论与风险等级' },
]

export default function ComplianceAdminPage() {
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">合规模块管理</h2>
        <p className="text-sm text-gray-500 mt-1">港壹医合作方合规模块 · 授权账号 · 证明文件 · 章节内容</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((it) => (
          <Link key={it.href} href={it.href}
            className="bg-white rounded-xl border border-gray-200 p-6 flex gap-4 hover:border-brand-gold hover:shadow-md transition-all">
            <span className="text-3xl">{it.icon}</span>
            <div>
              <h3 className="font-semibold text-brand-navy">{it.title}</h3>
              <p className="text-sm text-gray-500 mt-1">{it.desc}</p>
            </div>
          </Link>
        ))}
      </div>
      <div className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
        <b>访问入口：</b>合作方通过 <code className="bg-white px-1.5 py-0.5 rounded">/compliance/partner/login</code> 登录后查看合规文档。
        合作方账号与管理员后台完全隔离，登录后仅能访问合规模块。
      </div>
    </div>
  )
}
