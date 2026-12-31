'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import BundleGallery, { type GalleryFrame } from './BundleGallery'
import { type CollageItem } from './BundleCollage'
import TierConfigurator from './TierConfigurator'
import {
  OriginatorBadge,
  HkRegBadge,
  LegalClassBadge,
  MainlandBadge,
  TechIconBadge,
} from './DrugTrustBadges'

export type ConfigSku = {
  id: number
  code: string
  dosage: string | null
  period: string
  tier: string
  drugCount: string | null
  supplement: string | null
  otc: string | null
  hasEr1: boolean
  price: number
}

export type HeroFamily = {
  slug: string
  hkBrandName: string
  genericName: string
  hkProductName: string | null
  mainlandBrand: string | null
  regNos: string | null
  legalClass: string
  dosageForm: string | null
  isOriginator: boolean
  diseaseCategory: string
  manufacturer: string | null
  certHolder: string | null
  techIcon: string | null
  imageUrl: string | null
  hkRegZoomUrl: string | null
  labelBackUrl: string | null
  processImageUrl: string | null
  variantImages: string | null
}

type BundleItem = { name: string; regNo?: string; category: string }

function parseVariantImages(s?: string | null): { dosage: string; imageUrl?: string }[] {
  if (!s) return []
  try { return JSON.parse(s) } catch { return [] }
}

export default function RightsHero({
  family,
  skus,
  er1,
  supps,
  otcs,
  minPrice,
  maxPrice,
}: {
  family: HeroFamily
  skus: ConfigSku[]
  er1: { name: string; regNo: string }
  supps: string[]
  otcs: string[]
  minPrice: number
  maxPrice: number
}) {
  const dosageOptions = useMemo(() => Array.from(new Set(skus.map((s) => s.dosage || ''))).filter(Boolean), [skus])
  const [dosage, setDosage] = useState<string>(dosageOptions[0] || '')

  const variants = useMemo(() => parseVariantImages(family.variantImages), [family.variantImages])
  // 当前剂量的处方药实盒图（variant image binding：有则用，无则继承默认主图）
  const rxImage = useMemo(() => {
    const v = variants.find((x) => x.dosage === dosage)
    return v?.imageUrl || family.imageUrl || null
  }, [variants, dosage, family.imageUrl])

  const rxReg = family.regNos?.split(',')[0] || ''

  const collageItems: CollageItem[] = [
    {
      name: family.hkBrandName,
      imageUrl: rxImage,
      hkRegNo: rxReg || undefined,
      dosage: family.dosageForm || dosage || undefined,
      category: 'rx',
      isOriginator: family.isOriginator,
    },
    ...(skus.some((s) => s.hasEr1) ? [{ name: er1.name, category: 'device', hkRegNo: er1.regNo } as CollageItem] : []),
    ...supps.map((s) => ({ name: s, category: 'supplement' } as CollageItem)),
    ...otcs.map((o) => ({ name: o, category: 'otc' } as CollageItem)),
  ]

  const frames: GalleryFrame[] = [
    {
      key: 'overview',
      title: family.hkBrandName,
      subtitle: `${rxReg ? rxReg + ' · ' : ''}共 ${collageItems.length} 款配对产品 · ${family.legalClass}`,
      isCollage: true,
      collageItems,
      badge: '总览',
    },
    ...(rxImage ? [{
      key: 'box',
      title: family.hkBrandName,
      subtitle: `${rxReg} · ${dosage || family.dosageForm || '剂型'} · ${family.legalClass === 'POM' ? 'POM 处方药' : 'NP 非处方药'}`,
      imageUrl: rxImage,
      badge: '实盒',
    } as GalleryFrame] : []),
    ...(family.hkRegZoomUrl ? [{
      key: 'reg',
      title: family.hkBrandName,
      subtitle: `${rxReg} · 注册号特写`,
      imageUrl: family.hkRegZoomUrl,
      badge: 'HK 注册号',
    } as GalleryFrame] : []),
    ...(family.labelBackUrl ? [{
      key: 'back',
      title: family.hkBrandName,
      subtitle: '背面成分表 / 说明书实拍',
      imageUrl: family.labelBackUrl,
      badge: '成分表',
    } as GalleryFrame] : []),
    ...(family.processImageUrl ? [{
      key: 'process',
      title: family.hkBrandName,
      subtitle: `剂型工艺：${family.dosageForm || ''}`,
      imageUrl: family.processImageUrl,
      badge: '工艺',
    } as GalleryFrame] : []),
  ]

  return (
    <div className="mt-6 grid md:grid-cols-2 gap-10">
      {/* 左侧：药品身份 + 多帧画廊 */}
      <div>
        <div className="mb-5 max-w-xs">
          <BundleGallery frames={frames} caption="点击任意图片可全屏放大核验香港药盒英文名、产地及 HK 注册号印字" />
        </div>
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <OriginatorBadge isOriginator={family.isOriginator} />
          <LegalClassBadge legalClass={family.legalClass} />
        </div>
        <h1 className="text-4xl font-extrabold">{family.hkBrandName}</h1>
        {family.hkProductName && <p className="text-lg text-[#cfe0f2] mt-1 tracking-wide">{family.hkProductName}</p>}
        <p className="text-base text-[#cfe0f2] mt-2">{family.genericName}</p>
        <div className="flex flex-wrap items-center gap-3 mt-4">
          <MainlandBadge mainlandBrand={family.mainlandBrand} />
          <HkRegBadge regNos={family.regNos} />
        </div>
        <div className="flex flex-wrap gap-3 mt-4">
          <TechIconBadge techIcon={family.techIcon} />
          <span className="text-xs text-[#a9c0d8] inline-flex items-center">{family.diseaseCategory}</span>
        </div>
        {family.manufacturer && (
          <p className="text-sm text-[#a9c0d8] mt-4">
            生产药厂：{family.manufacturer}
            {family.certHolder ? ` · 香港持证商：${family.certHolder}` : ''}
          </p>
        )}
        <div className="mt-6 flex items-baseline gap-3">
          <span className="text-2xl font-extrabold text-[#7fd1cf]">RMB {minPrice.toLocaleString()}</span>
          {maxPrice > minPrice && <span className="text-lg text-[#a9c0d8]">– {maxPrice.toLocaleString()}</span>}
          <span className="text-sm text-[#a9c0d8]">· {skus.length} 款权益包</span>
        </div>
      </div>

      {/* 右侧：三阶配置器 */}
      <div className="bg-white rounded-2xl p-6 text-gray-800 shadow-xl">
        <h2 className="text-lg font-extrabold text-clinical-navy mb-5">三阶配置器 · 3 步锁定你的权益包</h2>
        <TierConfigurator slug={family.slug} skus={skus} onDosageChange={setDosage} />
      </div>
    </div>
  )
}
