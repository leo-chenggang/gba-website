'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import {
  LayoutDashboard, Home, Building2, Stethoscope, Package, Users,
  Newspaper, Handshake, Pill, Table, Link2, Search,
  Image as ImageIcon, ShieldCheck, Globe, Settings, LogOut, BarChart3, Share2,
  Sparkles, ClipboardList, Network, Inbox, ChevronDown, ShieldAlert, Play, ScrollText, Trash2,
  FileText,
} from 'lucide-react'

const navGroups = [
  {
    group: '内容管理',
    items: [
      { label: '仪表盘',   href: '/admin',         icon: LayoutDashboard },
      { label: '首页管理', href: '/admin/home',     icon: Home },
      { label: '关于我们', href: '/admin/about',    icon: Building2 },
      { label: '服务内容', href: '/admin/services', icon: Stethoscope },
      { label: '药品家族', href: '/admin/drug-families', icon: Pill },
      { label: '权益包SKU', href: '/admin/rights-skus', icon: Package },
      { label: '意向登记', href: '/admin/inquiries', icon: ClipboardList },
      { label: '团队管理', href: '/admin/team',     icon: Users },
      { label: '新闻管理', href: '/admin/news',     icon: Newspaper },
      { label: '合作伙伴', href: '/admin/partners', icon: Handshake },
      { label: '药品中心', href: '/admin/pharmacy', icon: Pill },
      { label: '药品对照', href: '/admin/drug-comparison', icon: Table },
      { label: '处方药配对', href: '/admin/pairings', icon: Link2 },
      { label: '搜索药品', href: '/admin/products', icon: Search },
      { label: '医美中心', href: '/admin/aesthetics', icon: Sparkles },
      { label: '机构代码', href: '/admin/referral-codes', icon: Network },
      { label: '临床规则', href: '/admin/clinical-rules', icon: ShieldAlert },
      { label: '全站文案', href: '/admin/content', icon: FileText },
      { label: 'AI 评测', href: '/admin/ai-eval', icon: Play },
    ],
  },
  {
    group: '系统',
    items: [
      { label: '联络信息中心', href: '/admin/leads', icon: Inbox },
      { label: '社交媒体', href: '/admin/social-links', icon: Share2 },
      { label: '访客分析', href: '/admin/analytics', icon: BarChart3 },
      { label: '媒体库',   href: '/admin/media',    icon: ImageIcon },
      { label: '合规模块', href: '/admin/compliance', icon: ShieldCheck },
      { label: '相关网站', href: '/admin/related-sites', icon: Globe },
      { label: '操作审计', href: '/admin/audit-logs', icon: ScrollText },
      { label: '回收站', href: '/admin/trash', icon: Trash2 },
      { label: '全局设置', href: '/admin/settings', icon: Settings },
    ],
  },
]

const isItemActive = (pathname: string, href: string) =>
  href === '/admin' ? pathname === '/admin' : pathname.startsWith(href)

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  // 分组折叠：默认只展开当前活跃分组，其他折叠；可点击标题切换
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {}
    navGroups.forEach((g) => {
      const active = g.items.some((item) => isItemActive(pathname, item.href))
      init[g.group] = !active
    })
    return init
  })

  // 路由变化时，自动展开当前分组（不覆盖用户手动折叠的其他分组）
  useEffect(() => {
    setCollapsed((prev) => {
      const next = { ...prev }
      navGroups.forEach((g) => {
        const active = g.items.some((item) => isItemActive(pathname, item.href))
        if (active) next[g.group] = false
      })
      return next
    })
  }, [pathname])

  const toggleGroup = (group: string) =>
    setCollapsed((prev) => ({ ...prev, [group]: !prev[group] }))

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' })
    router.push('/admin/login')
  }

  return (
    <aside className="w-64 min-h-screen bg-brand-navy text-white flex flex-col">

      {/* ── Logo ── */}
      <div className="px-6 py-5 border-b border-white/10 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-brand-gold flex items-center justify-center font-bold text-brand-navy text-base shrink-0">
          G
        </div>
        <div>
          <p className="font-bold text-sm leading-tight">GBA Life Science</p>
          <p className="text-[11px] text-white/45">后台管理系统</p>
        </div>
      </div>

      {/* ── Nav ── */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        {navGroups.map(({ group, items }) => {
          const isCollapsed = collapsed[group]
          const activeCount = items.filter((item) => isItemActive(pathname, item.href)).length
          return (
            <div key={group} className="mb-3">
              <button
                onClick={() => toggleGroup(group)}
                className="w-full flex items-center justify-between px-3 py-1.5 rounded-md hover:bg-white/5 transition-colors"
              >
                <span className="text-[10px] font-semibold tracking-widest uppercase text-white/35">
                  {group}
                  {activeCount > 0 && (
                    <span className="ml-2 text-brand-gold normal-case tracking-normal">{`(${activeCount})`}</span>
                  )}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 text-white/35 transition-transform duration-200 ${isCollapsed ? '-rotate-90' : ''}`} />
              </button>
              {!isCollapsed && (
                <ul className="mt-1 space-y-0.5">
                  {items.map((item) => {
                    const active = isItemActive(pathname, item.href)
                    const Icon = item.icon
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 ${
                            active
                              ? 'bg-brand-gold text-brand-navy font-semibold'
                              : 'text-white/70 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          {item.label}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )
        })}
      </nav>

      {/* ── Logout ── */}
      <div className="p-3 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-white/60 hover:bg-white/10 hover:text-white transition-all duration-150"
        >
          <LogOut className="w-4 h-4" />
          退出登录
        </button>
      </div>

    </aside>
  )
}
