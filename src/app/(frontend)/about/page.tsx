export const revalidate = 3600

import prisma from '@/lib/prisma'
import AboutTabs from '@/components/frontend/AboutTabs'
import BrandHeroSection from '@/components/frontend/about/BrandHeroSection'
import AnchorSubNav from '@/components/frontend/about/AnchorSubNav'
import EntityIsolationDiagram from '@/components/frontend/about/EntityIsolationDiagram'
import CoreValuesGrid from '@/components/frontend/about/CoreValuesGrid'
import FounderProfileCard from '@/components/frontend/about/FounderProfileCard'
import ComplianceProofMatrix from '@/components/frontend/about/ComplianceProofMatrix'
import ServiceFlowTimeline from '@/components/frontend/about/ServiceFlowTimeline'
import ServicesPreviewTabs from '@/components/frontend/about/ServicesPreviewTabs'
import PolicyEcosystemSection from '@/components/frontend/about/PolicyEcosystemSection'
import CompanyFaqAccordion from '@/components/frontend/about/CompanyFaqAccordion'

// 安全解析 JSON（失败返回 null）
function parseJson<T>(s?: string | null): T | null {
  if (!s) return null
  try { return JSON.parse(s) as T } catch { return null }
}

export default async function AboutPage() {
  const settings = await prisma.siteSettings.findFirst()

  const heroMetrics = parseJson<{ label: string; value: string }[]>(settings?.aboutHeroMetrics)
  const values = parseJson<{ title: string; desc: string }[]>(settings?.aboutCoreValues)
  const founderTitles = (settings?.aboutFounderTitles || '').split('\n').map((s) => s.trim()).filter(Boolean)
  const scope = parseJson<{ side: 'can' | 'cannot'; text: string }[]>(settings?.aboutServiceScope)
  const services = parseJson<{ title: string; desc: string; tag: string }[]>(settings?.aboutServices)
  const faq = parseJson<{ question: string; answer: string }[]>(settings?.aboutFaq)
  const policyPoints = parseJson<{ title: string; desc: string }[]>(settings?.aboutPolicyPoints)

  return (
    <div>
      {/* 01 品牌 Hero + 数据徽章 */}
      <BrandHeroSection
        title={settings?.aboutHeroTitle}
        subtitle={settings?.aboutHeroSubtitle}
        metrics={heroMetrics}
      />

      {/* 关于我们导航 */}
      <AboutTabs current="company" />

      {/* 吸顶锚点子导航 */}
      <AnchorSubNav />

      {/* 02 三元主体与资金流向隔离图 */}
      <EntityIsolationDiagram />

      {/* 03 三大核心价值 */}
      <CoreValuesGrid values={values} />

      {/* 04 创始人与资质徽章 */}
      <FounderProfileCard
        name={settings?.aboutFounderName}
        badges={founderTitles}
        intro={settings?.aboutFounderIntro}
      />

      {/* 05 四层合规资质 + 证照画廊 */}
      <ComplianceProofMatrix />

      {/* 06 九步流程 + 服务边界双栏 */}
      <ServiceFlowTimeline scope={scope} />

      {/* 07 权益包与增值服务速览 */}
      <ServicesPreviewTabs services={services} />

      {/* 08 政策背景与生态合作里程碑 */}
      <PolicyEcosystemSection policyPoints={policyPoints} />

      {/* 09 高频 FAQ */}
      <CompanyFaqAccordion faq={faq} />
    </div>
  )
}
