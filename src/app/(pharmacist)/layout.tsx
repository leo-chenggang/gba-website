'use client'

import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ClipboardList, CheckCircle2, XCircle, LogOut, ShieldCheck } from 'lucide-react'

// ════════════════════════════════════════════════════════════════
// LC-ONE V4.0 药剂师工作台布局（src/app/(pharmacist)/layout.tsx）
// 医疗绿侧边栏 #064E3B · 主色 #059669 · 背景 #F8FAFB（6企 Apple HIG 对齐）
// ════════════════════════════════════════════════════════════════

function PharmacistShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()

  const nav = [
    { href: '/pharmacist', label: '待处理工单', icon: ClipboardList, active: pathname === '/pharmacist' },
    { href: '/pharmacist?status=RESOLVED', label: '已完成', icon: CheckCircle2, active: false },
    { href: '/pharmacist?status=REJECTED', label: '已退回', icon: XCircle, active: false },
  ]

  const logout = async () => {
    await fetch('/api/pharmacist/auth/logout', { method: 'POST' })
    router.replace('/pharmacist/login')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-[#F8FAFB] flex">
      {/* 深绿侧边栏 */}
      <aside className="w-60 shrink-0 bg-pharmacist-deep text-white flex flex-col">
        <div className="px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#34D399]" />
            <span className="font-bold">药剂师工作台</span>
          </div>
          <p className="text-xs text-white/60 mt-1">香港注册药剂师 HITL 中台</p>
        </div>
        <nav className="flex-1 py-3">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`flex items-center gap-2.5 px-5 py-2.5 text-sm transition-colors ${n.active ? 'bg-pharmacist-accent/30 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}
            >
              <n.icon className="w-4 h-4" />
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="px-5 py-4 border-t border-white/10">
          <button onClick={logout} className="flex items-center gap-2 text-sm text-white/70 hover:text-white transition-colors">
            <LogOut className="w-4 h-4" /> 退出登录
          </button>
        </div>
      </aside>
      {/* 内容区 */}
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  )
}

export default function PharmacistLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  if (pathname === '/pharmacist/login') {
    return <div className="min-h-screen bg-[#F8FAFB]">{children}</div>
  }
  return <PharmacistShell>{children}</PharmacistShell>
}
