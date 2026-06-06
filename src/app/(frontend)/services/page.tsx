export const dynamic = 'force-dynamic'

import prisma from '@/lib/prisma'
import Link from 'next/link'
import ServiceTabs from '@/components/frontend/ServiceTabs'

const SERVICE_META: Record<string, { icon: string; desc: string }> = {
  teleconsultation: { icon: '🩺', desc: '连接香港专科医生与大湾区患者，提供在线视频问诊、处方开具、病历管理等一站式远程医疗服务。' },
  'pharmacy-delivery': { icon: '📦', desc: '依托跨境药品流通资质，为患者提供香港注册药品的合规配送服务，覆盖大湾区主要城市。' },
  'health-app': { icon: '📱', desc: '个人健康管理应用，支持健康档案管理、用药提醒、体检报告解读等智能化健康追踪功能。' },
  'drug-registration-hk': { icon: '📋', desc: '协助内地药企完成香港药品注册，提供法规咨询、申报资料准备、审批跟进等全流程服务。' },
  b2b: { icon: '🤝', desc: '为医疗机构、药企、保险公司提供跨境医疗合作解决方案，搭建大湾区医疗产业协作平台。' },
}

export default async function ServicesPage() {
  const services = await prisma.serviceSection.findMany({ orderBy: { id: 'asc' } })

  return (
    <div>
      <section className="bg-gradient-to-br from-[#0A2647] to-[#0d3060] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">服务内容</h1>
          <p className="text-gray-300">覆盖跨境医疗全流程的一站式服务</p>
        </div>
      </section>

      <ServiceTabs current="all" />

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {services.map((s) => {
              const meta = SERVICE_META[s.key]
              return (
                <Link
                  key={s.key}
                  href={`/services/${s.key}`}
                  className="group bg-white rounded-xl border border-gray-100 p-6 hover:shadow-lg hover:border-[#C9A84C]/30 transition-all flex gap-5"
                >
                  <div className="shrink-0 w-16 h-16 bg-[#F4F7FB] rounded-xl flex items-center justify-center text-3xl">
                    {meta?.icon || '⚕️'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-800 group-hover:text-[#0A2647] transition-colors mb-1">
                      {s.title}
                    </h3>
                    {s.titleEn && <p className="text-xs text-gray-400 mb-2">{s.titleEn}</p>}
                    <p className="text-sm text-gray-500 line-clamp-2">
                      {s.description || meta?.desc}
                    </p>
                    <span className="inline-block mt-3 text-xs text-[#1E6FBF] opacity-0 group-hover:opacity-100 transition-opacity">
                      了解详情 →
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}