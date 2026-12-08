'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, Home, Building2, Stethoscope, Package, Users,
  Newspaper, Handshake, Pill, Table, Link2, Search, MessageSquare,
  Image as ImageIcon, ShieldCheck, Globe, Settings, LogOut, BarChart3, Share2,
  Sparkles, ClipboardList, Network, Inbox,
} from 'lucide-react'

const navGroups = [
  {
    group: '内容管理',
    items: [
      { label: '仪表盘',   href: '/admin',         icon: LayoutDashboard },
      { label: '首页管理', href: '/admin/home',     icon: Home },
      { label: '关于我们', href: '/admin/about',    icon: Building2 },
      { label: '服务内容', href: '/admin/services', icon: Stethoscope },
      { label: '权益包',   href: '/admin/rights',   icon: Package },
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
    ],
  },
  {
    group: '系统',
    items: [
      { label: '联络信息中心', href: '/admin/leads', icon: Inbox },
      { label: '客户留言', href: '/admin/messages', icon: MessageSquare },
      { label: '社交媒体', href: '/admin/social-links', icon: Share2 },
      { label: '访客分析', href: '/admin/analytics', icon: BarChart3 },
      { label: '媒体库',   href: '/admin/media',    icon: ImageIcon },
      { label: '合规模块', href: '/admin/compliance', icon: ShieldCheck },
      { label: '相关网站', href: '/admin/related-sites', icon: Globe },
      { label: '全局设置', href: '/admin/settings', icon: Settings },
    ],
  },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' })
    router.push('/admin/login')
  }

  const isActive = (href: string) =>
    href === '/admin' ? pathname === '/admin' : pathname.startsWith(href)

  return (
    <aside className="w-64 min-h-screen bg-[#0A2647] text-white flex flex-col">

      {/* ── Logo ── */}
      <div className="px-6 py-5 border-b border-white/10 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-[#C9A84C] flex items-center justify-center font-bold text-[#0A2647] text-base shrink-0">
          G
        </div>
        <div>
          <p className="font-bold text-sm leading-tight">GBA Life Science</p>
          <p className="text-[11px] text-white/45">后台管理系统</p>
        </div>
      </div>

      {/* ── Nav ── */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        {navGroups.map(({ group, items }) => (
          <div key={group} className="mb-6">
            <p className="ml-3 mb-1.5 text-[10px] font-semibold tracking-widest uppercase text-white/35">
              {group}
            </p>
            <ul className="space-y-0.5">
              {items.map((item) => {
                const active = isActive(item.href)
                const Icon = item.icon
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 ${
                        active
                          ? 'bg-[#C9A84C] text-[#0A2647] font-semibold'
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
          </div>
        ))}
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
