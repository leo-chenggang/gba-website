import prisma from '@/lib/prisma'
import HeroBanner from '@/components/frontend/HeroBanner'
import StatsCounter from '@/components/frontend/StatsCounter'
import ServiceCard from '@/components/frontend/ServiceCard'
import PartnerLogo from '@/components/frontend/PartnerLogo'
import DrugComparisonTable from '@/components/frontend/DrugComparisonTable'
import ProductSearch from '@/components/frontend/ProductSearch'
import RelatedSites from '@/components/frontend/RelatedSites'
import Reveal from '@/components/frontend/Reveal'
import SectionHeader from '@/components/frontend/SectionHeader'
import ValueProposition from '@/components/frontend/ValueProposition'

export const revalidate = 30

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "香港醫生能否為內地患者提供遠程問診？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "可以。港壹醫（信興互聯網醫院）依託粵港澳大灣區「兩地行醫權」政策，香港註冊醫生可通過互聯網醫院平台為內地患者提供合規的遠程問診服務。",
      },
    },
    {
      "@type": "Question",
      "name": "如何購買香港原產地藥品？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "通過港壹醫藥品中心搜索藥名、成份或症狀，香港醫生遠程問診後開具處方，再由香港持牌藥房（華興藥行）按處方配送。全程符合《互聯網診療管理辦法》及香港《藥劑業及毒藥條例》（Cap.138）。",
      },
    },
    {
      "@type": "Question",
      "name": "港壹醫提供哪些服務？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "港壹醫提供五大服務：①跨境遠程問診（香港醫生）；②香港原產地藥品配送；③健康管理 App；④內地藥品香港註冊上市輔導；⑤B2B 企業服務。覆蓋跨境醫療全流程。",
      },
    },
    {
      "@type": "Question",
      "name": "香港藥品如何跨境配送？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "藥品由香港持牌藥房按處方出貨，經合規跨境物流直送內地。處方藥需憑醫生處方，非處方藥及保健品可直接購買，全程可追溯。",
      },
    },
    {
      "@type": "Question",
      "name": "內地藥品如何在香港註冊上市？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "港壹醫提供內地藥品香港註冊上市輔導服務，協助藥企完成香港藥劑業及毒藥管理局的中成藥註冊（HKC）及西藥註冊（HK）流程。",
      },
    },
    {
      "@type": "Question",
      "name": "港壹醫的醫生和藥房是否合規持牌？",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "是。港壹醫合作醫生均為香港醫務委員會（MCHK）註冊醫生，藥房為香港藥劑業及毒藥管理局持牌藥房。平台持有互聯網醫院資質，全程合規。",
      },
    },
  ],
}

export default async function HomePage() {
  const services = await prisma.serviceSection.findMany({
    orderBy: { id: 'asc' },
  })

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }}
      />
      <HeroBanner />

      <ValueProposition />

      <DrugComparisonTable />
      <ProductSearch />

      <StatsCounter />

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader eyebrow="Our Services" title="我们的服务" subtitle="覆盖跨境医疗全流程" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s, i) => (
              <Reveal key={s.key} delay={i * 80} className="h-full">
                <ServiceCard
                  title={s.title}
                  titleEn={s.titleEn}
                  description={s.description}
                  imageUrl={s.imageUrl}
                  href={`/services/${s.key}`}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <PartnerLogo />
      <RelatedSites />
    </>
  )
}