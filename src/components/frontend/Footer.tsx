import Link from 'next/link'
import prisma from '@/lib/prisma'

export default async function Footer() {
  const settings = await prisma.siteSettings.findFirst()

  return (
    <footer className="bg-[#0A2647] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* 公司信息 */}
          <div>
            <h3 className="text-lg font-bold mb-3">
              {settings?.siteName || 'GBA Life Science'}
            </h3>
            <p className="text-sm text-gray-300 leading-relaxed">
              连接粤港澳大湾区优质医疗资源，提供跨境医疗服务。
            </p>
          </div>

          {/* 快速链接 */}
          <div>
            <h4 className="text-sm font-semibold mb-3 text-gray-200">快速链接</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><Link href="/about" className="hover:text-white transition-colors">关于我们</Link></li>
              <li><Link href="/services" className="hover:text-white transition-colors">服务内容</Link></li>
              <li><Link href="/team" className="hover:text-white transition-colors">团队</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">联系我们</Link></li>
              <li><Link href="/compliance/privacy-policy" className="hover:text-white transition-colors">隐私政策</Link></li>
              <li><Link href="/compliance/terms-of-service" className="hover:text-white transition-colors">服务条款</Link></li>
            </ul>
          </div>

          {/* 联系方式 */}
          <div>
            <h4 className="text-sm font-semibold mb-3 text-gray-200">联系我们</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              {settings?.email && <li>📧 {settings.email}</li>}
              {settings?.phone && <li>📞 {settings.phone}</li>}
              {settings?.address && <li>📍 {settings.address}</li>}
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} {settings?.siteName || 'GBA Life Science'}. All rights reserved.
        </div>
      </div>
    </footer>
  )
}