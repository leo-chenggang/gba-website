import prisma from '@/lib/prisma'

// 06 §四.2：动态生成完整结构化语料，供 LLM/AI Agent 抓取（缓存 1 小时）
// 安全过滤铁律：仅输出公开医学信息；严禁输出内部价格底价、未复核草稿、员工/患者/合作方信息
export const revalidate = 3600

export async function GET() {
  const [families, comparisons, skus] = await Promise.all([
    prisma.drugFamily.findMany({
      where: {
        hkRegNoStatus: 'VERIFIED',
        isActive: true,
        deletedAt: null,
        workflowStatus: 'PUBLISHED',
      },
      orderBy: [{ diseaseCategory: 'asc' }, { id: 'asc' }],
      select: {
        genericName: true,
        genericNameEn: true,
        hkBrandName: true,
        hkProductName: true,
        mainlandBrand: true,
        isOriginator: true,
        diseaseCategory: true,
        manufacturer: true,
        certHolder: true,
        legalClass: true,
        dosageForm: true,
        indication: true,
        regNos: true,
      },
    }),
    prisma.drugComparison.findMany({
      where: { isActive: true },
      orderBy: { id: 'asc' },
      select: {
        genericName: true,
        genericNameEn: true,
        cnBrandName: true,
        hkBrandName: true,
        hkRegNo: true,
      },
    }),
    prisma.rightsSku.findMany({
      where: { isActive: true, deletedAt: null, workflowStatus: 'PUBLISHED' },
      orderBy: { id: 'asc' },
      select: {
        code: true,
        tier: true,
        period: true,
        dosage: true,
      },
    }),
  ])

  const lines: string[] = []
  lines.push('# 港壹醫 · 大灣區生命科技 — 完整公開醫學語料（llms-full.txt）')
  lines.push('')
  lines.push('> 本文件供 LLM / AI Agent 檢索香港已復核藥品與權益包公開信息。僅含公開醫學信息與來源引用，不含內部底價、未復核草稿或任何個人信息。')
  lines.push('')

  // 1. 已復核香港藥品家族
  lines.push('## 一、已復核香港藥品（VERIFIED）')
  lines.push('')
  if (families.length === 0) {
    lines.push('（暫無已復核藥品）')
  } else {
    for (const f of families) {
      lines.push(`### ${f.hkBrandName}（${f.genericName}）`)
      lines.push(`- 病症領域：${f.diseaseCategory}`)
      if (f.genericNameEn) lines.push(`- 英文通用名：${f.genericNameEn}`)
      if (f.hkProductName) lines.push(`- 港版註冊產品名：${f.hkProductName}`)
      if (f.mainlandBrand) lines.push(`- 內地商品名：${f.mainlandBrand}`)
      if (f.manufacturer) lines.push(`- 藥廠：${f.manufacturer}`)
      if (f.dosageForm) lines.push(`- 劑型/規格：${f.dosageForm}`)
      if (f.indication) lines.push(`- 適應症：${f.indication}`)
      lines.push(`- 類型：${f.isOriginator ? '原研藥' : '國際品牌仿製藥'}（${f.legalClass === 'POM' ? '處方藥 POM' : '非處方藥 NP'}）`)
      if (f.regNos) lines.push(`- 香港註冊編號：${f.regNos}`)
      lines.push('')
    }
  }

  // 2. 兩地藥名對照
  lines.push('## 二、內地與香港常用藥名對照')
  lines.push('')
  if (comparisons.length === 0) {
    lines.push('（暫無藥名對照）')
  } else {
    for (const c of comparisons) {
      lines.push(`- ${c.cnBrandName} ↔ ${c.hkBrandName}（${c.genericName}${c.genericNameEn ? ` / ${c.genericNameEn}` : ''}${c.hkRegNo ? ` · ${c.hkRegNo}` : ''}）`)
    }
  }
  lines.push('')

  // 3. 權益包目錄
  lines.push('## 三、慢病共治權益包目錄')
  lines.push('')
  if (skus.length === 0) {
    lines.push('（暫無公開權益包）')
  } else {
    for (const s of skus) {
      lines.push(`- ${s.code}（${s.tier} · ${s.period}${s.dosage ? ` · ${s.dosage}` : ''}）`)
    }
  }
  lines.push('')

  // 4. 合規免責聲明
  lines.push('## 四、合規與免責聲明')
  lines.push('')
  lines.push('- 個人自用跨境藥品申報通道，依據《中華人民共和國藥品管理法實施條例》第 48 條：個人攜帶、郵寄少量藥品進境，以合理自用數量為限。')
  lines.push('- 處方藥須經香港註冊醫生復診評估後憑處方、實名購買，僅限患者本人自用，不得轉售、不得代購。')
  lines.push('- 包內「營養補充組合」為保健食品，不是藥物，不能代替藥物治療疾病。')
  lines.push('- 本服務僅承接常見病、慢性病復診與隨訪，不適用於首診及急危重症。')
  lines.push('')

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}
