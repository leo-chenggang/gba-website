import { redirect } from 'next/navigation'
import { checkAuth } from '@/lib/auth'
import Sidebar from '@/components/admin/Sidebar'
import { isCny2027Active } from '@/lib/config/festivals'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const authed = await checkAuth()
  if (!authed) redirect('/login')

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {/* 顶栏 */}
        <header className="h-14 bg-white border-b border-gray-200 flex items-center px-6 shrink-0">
          <h1 className="text-sm font-medium text-gray-500">GBA Life Science · 后台管理</h1>
          <span className="ml-3 text-xs px-2.5 py-1 rounded-full bg-gray-100 text-gray-600">平台全局视角</span>
          {isCny2027Active() && (
            <span className="ml-auto text-xs px-2.5 py-1 rounded-full border border-[#D4AF37]/60 bg-[#FFFDF7] text-[#B48A1E]">丁未新春</span>
          )}
        </header>
        {/* 内容区 */}
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
