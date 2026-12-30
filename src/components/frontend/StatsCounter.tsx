import prisma from '@/lib/prisma'
import Reveal from '@/components/frontend/Reveal'
import SectionHeader from '@/components/frontend/SectionHeader'

// 品牌/厂商杂质正则（公司后缀 + 品牌名）
const BRAND_PATTERN = /(Inc|Ltd|LTD|LLC|AG|GmbH|Co\.|Corp|有限公司|公司|Pharma|Laborator|製藥|制药|廠|厂|藥廠|Menarini|Teva|Sanofi|Alcon|Fresenius|Medicom|Mustela|Stella|Systane|Ezerra|Ceradan|Dicoflor|Bioxtra)/i

// 泛化/类型/剂型词（非治疗品类）
const GENERIC_WORDS = new Set([
  '处方药', '其他', '其他分類', '保健產品', '營養產品', '自費藥物', '居家醫療用品',
  '外用產品', '吸入器', '潤膚膏', '寵物口服自費藥物', '成藥', '醫療用品', '健康產品',
  '個人護理', '護膚', '母嬰', '男士', '女士', '兒童', '長者', '家庭', '套裝',
  '噴霧劑', '滴眼液', '藥膏', '貼劑', '口服', '針劑',
])

// 统计真实药品品类数（排除品牌/厂商 + 泛化词）
async function countDrugCategories(): Promise<number> {
  const rows = await prisma.hkfcpProduct.findMany({
    where: { inStock: true },
    select: { categories: true },
  })
  const catSet = new Set<string>()
  for (const r of rows) {
    try {
      const arr = JSON.parse(r.categories || '[]') as string[]
      for (const c of arr) {
        const cc = (c || '').trim()
        if (!cc) continue
        if (BRAND_PATTERN.test(cc)) continue
        if (GENERIC_WORDS.has(cc)) continue
        // 过滤截断词（以 ( 或 [ 结尾）
        if (/[\(\[（][^\)\]）]*$/.test(cc)) continue
        catSet.add(cc)
      }
    } catch {
      // 非 JSON，跳过
    }
  }
  return catSet.size
}

export default async function StatsCounter() {
  const [teamCount, drugCount, categoryCount, partnerCount, serviceCount] = await Promise.all([
    prisma.teamMember.count({ where: { isActive: true } }),
    prisma.hkfcpProduct.count({ where: { inStock: true } }),
    countDrugCategories(),
    prisma.partner.count({ where: { isActive: true } }),
    prisma.serviceSection.count(),
  ])

  const stats = [
    { value: teamCount, label: '医疗专家' },
    { value: drugCount, label: '香港药品' },
    { value: categoryCount, label: '药品品类' },
    { value: partnerCount, label: '合作伙伴' },
    { value: serviceCount, label: '服务板块' },
  ]

  return (
    <section className="py-16 bg-[#F4F7FB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader eyebrow="By The Numbers" title="实力数据" subtitle="真实数据见证跨境医疗实力" />
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 80} className="text-center">
              <p className="text-4xl sm:text-5xl font-bold text-[var(--brand-navy)] mb-2 tracking-tight">
                {s.value.toLocaleString('en-US')}
              </p>
              <p className="text-sm text-gray-600">{s.label}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
