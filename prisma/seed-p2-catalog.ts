import fs from 'node:fs'
import path from 'node:path'
import prisma from '../src/lib/prisma.ts'

// P2 第二期 51 品主数据 + RAG 切片幂等 seed
// 数据源：prisma/seeds/seed-p2-catalog.json（P2_04 唯一基准）
// 幂等：BundleProduct upsert by skuCode；KnowledgeChunk upsert by sourceKey
// 绝不覆盖管理员/药剂师后续手工修改（仅按 skuCode/sourceKey 定向 upsert）

interface CatalogItem {
  skuCode: string
  category: string
  name: string
  genericName: string
  regNo?: string
  manufacturer?: string
  spec?: string
  courseMonths: number
  unitPriceCny: number
  price3BoxesCny?: number
  pharmacistFee3BoxesCny?: number
  boxes12m?: number
  ingredientTags?: string[]
  reviewStatus?: string
  ragPatientSummary?: string
}

const SEED_PATH = path.resolve(__dirname, 'seeds', 'seed-p2-catalog.json')

function readCatalog(): CatalogItem[] {
  const raw = fs.readFileSync(SEED_PATH, 'utf-8')
  return JSON.parse(raw) as CatalogItem[]
}

async function main() {
  const items = readCatalog()
  console.log(`[seed-p2-catalog] 读取 ${items.length} 款产品`)

  let productCount = 0
  let chunkCount = 0

  for (const it of items) {
    const tags = (it.ingredientTags ?? []).join(',')
    const reviewStatus = it.reviewStatus || 'VERIFIED'

    await prisma.bundleProduct.upsert({
      where: { skuCode: it.skuCode },
      create: {
        skuCode: it.skuCode,
        category: it.category,
        name: it.name,
        genericName: it.genericName,
        regNo: it.regNo ?? null,
        manufacturer: it.manufacturer ?? null,
        spec: it.spec ?? null,
        courseMonths: it.courseMonths,
        unitPriceCny: it.unitPriceCny,
        price3BoxesCny: it.price3BoxesCny ?? null,
        pharmacistFee3BoxesCny: it.pharmacistFee3BoxesCny ?? null,
        boxes12m: it.boxes12m ?? null,
        ingredientTags: tags,
        reviewStatus,
        ragPatientSummary: it.ragPatientSummary ?? null,
      },
      update: {
        category: it.category,
        name: it.name,
        genericName: it.genericName,
        regNo: it.regNo ?? null,
        manufacturer: it.manufacturer ?? null,
        spec: it.spec ?? null,
        courseMonths: it.courseMonths,
        unitPriceCny: it.unitPriceCny,
        price3BoxesCny: it.price3BoxesCny ?? null,
        pharmacistFee3BoxesCny: it.pharmacistFee3BoxesCny ?? null,
        boxes12m: it.boxes12m ?? null,
        ingredientTags: tags,
        reviewStatus,
        ragPatientSummary: it.ragPatientSummary ?? null,
      },
    })
    productCount++

    // RAG 切片（每品 2 片：core + interaction，幂等 upsert by sourceKey）
    const courseLabel =
      it.courseMonths === 0 ? '按需' : `${it.courseMonths} 个月/盒`
    const coreContent =
      `${it.name}（${it.genericName}${it.regNo ? `，${it.regNo}` : ''}），` +
      `规格 ${it.spec ?? '—'}，每盒 ${courseLabel} 疗程。` +
      (it.reviewStatus === 'PENDING_REVIEW'
        ? '【待复核 PENDING_REVIEW】本品价格/疗程口径待财务或临床二次签核，请以正式核验为准。'
        : '')

    const chunks: Array<{
      sourceKey: string
      targetRole: string
      category: string
      title: string
      content: string
      reviewStatus: string
    }> = [
      {
        sourceKey: `p2:${it.skuCode}:core`,
        targetRole: 'patient',
        category: 'product_core',
        title: `${it.skuCode} 核心安全指引`,
        content: coreContent,
        reviewStatus,
      },
      {
        sourceKey: `p2:${it.skuCode}:interaction`,
        targetRole: 'both',
        category: 'ddi_storage',
        title: `${it.skuCode} 搭配禁忌与用药提示`,
        content: it.ragPatientSummary ?? coreContent,
        reviewStatus,
      },
    ]

    for (const c of chunks) {
      await prisma.knowledgeChunk.upsert({
        where: { sourceKey: c.sourceKey },
        create: {
          sourceKey: c.sourceKey,
          targetRole: c.targetRole,
          category: c.category,
          title: c.title,
          keywords: `${it.genericName},${it.name},${it.skuCode}`,
          content: c.content,
          sourceCitation: 'P2_04 / seed-p2-catalog.json',
          reviewStatus: c.reviewStatus,
          isActive: true,
        },
        update: {
          targetRole: c.targetRole,
          category: c.category,
          title: c.title,
          keywords: `${it.genericName},${it.name},${it.skuCode}`,
          content: c.content,
          reviewStatus: c.reviewStatus,
          isActive: true,
        },
      })
      chunkCount++
    }
  }

  console.log(`[seed-p2-catalog] 完成：${productCount} 品主数据，${chunkCount} 条 RAG 切片`)
}

main()
  .then(async () => {
    // 验收统计
    const byCat = await prisma.bundleProduct.groupBy({
      by: ['category'],
      _count: { _all: true },
    })
    console.log('[验收] BundleProduct 分类计数：', JSON.stringify(byCat))
    const p2chunks = await prisma.knowledgeChunk.count({
      where: { sourceKey: { startsWith: 'p2:' } },
    })
    console.log(`[验收] KnowledgeChunk p2: 切片数 = ${p2chunks}（须 >= 102）`)
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('[seed-p2-catalog] 失败：', e)
    await prisma.$disconnect()
    process.exit(1)
  })
