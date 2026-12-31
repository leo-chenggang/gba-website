import EmptyBundleImage from './EmptyBundleImage'

export type CollageItem = {
  name: string
  imageUrl?: string | null
  hkRegNo?: string | null
  dosage?: string | null
  category?: string // rx / device / supplement / otc
  count?: string // 盒数角标
  isOriginator?: boolean | null
}

const CATEGORY_LABEL: Record<string, string> = {
  rx: 'Rx 处方药',
  device: '器械',
  supplement: '膳食补充剂',
  otc: '港版 OTC',
}

function ItemCell({ item, className = '' }: { item: CollageItem; className?: string }) {
  const cat = item.category ? CATEGORY_LABEL[item.category] : null
  if (!item.imageUrl) {
    return (
      <div className={`relative ${className}`}>
        <EmptyBundleImage name={item.name} hkRegNo={item.hkRegNo} dosage={item.dosage} isOriginator={item.isOriginator} className="rounded-none h-full" />
      </div>
    )
  }
  return (
    <div className={`relative overflow-hidden bg-white ${className}`}>
      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain" loading="lazy" />
      {/* 左上角：分类标签 */}
      {cat && (
        <span className="absolute top-1.5 left-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded bg-clinical-navy/85 text-white">{cat}</span>
      )}
      {/* 右下角：盒数角标 */}
      {item.count && (
        <span className="absolute bottom-1.5 right-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-clinical-teal text-white">{item.count}</span>
      )}
    </div>
  )
}

export default function BundleCollage({ items, className = '' }: { items: CollageItem[]; className?: string }) {
  const shown = items.slice(0, 4)
  const overflow = items.length - shown.length
  const n = shown.length
  if (n === 0) return null

  // N = 1：居中单品
  if (n === 1) {
    return <div className={`aspect-square ${className}`}><ItemCell item={shown[0]} className="h-full" /></div>
  }

  // N = 2：左右双栏 50/50
  if (n === 2) {
    return (
      <div className={`grid grid-cols-2 aspect-square relative ${className}`}>
        <ItemCell item={shown[0]} className="border-r border-[#E5E7EB]" />
        <ItemCell item={shown[1]} className="" />
        {/* 中间连接徽标 */}
        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-clinical-teal text-white flex items-center justify-center text-[10px] font-bold shadow">
          +
        </span>
      </div>
    )
  }

  // N = 3：左主 60% + 右副 40% 上下均分
  if (n === 3) {
    return (
      <div className={`grid grid-cols-5 aspect-square ${className}`}>
        <div className="col-span-3 border-r border-[#E5E7EB]">
          <ItemCell item={shown[0]} className="h-full" />
        </div>
        <div className="col-span-2 grid grid-rows-2">
          <ItemCell item={shown[1]} className="border-b border-[#E5E7EB]" />
          <ItemCell item={shown[2]} className="" />
        </div>
      </div>
    )
  }

  // N ≥ 4：2×2 四宫格 + 溢出角标
  return (
    <div className={`grid grid-cols-2 grid-rows-2 aspect-square relative ${className}`}>
      <ItemCell item={shown[0]} className="border-r border-b border-[#E5E7EB]" />
      <ItemCell item={shown[1]} className="border-b border-[#E5E7EB]" />
      <ItemCell item={shown[2]} className="border-r border-[#E5E7EB]" />
      <div className="relative">
        <ItemCell item={shown[3]} className="h-full" />
        {overflow > 0 && (
          <div className="absolute inset-0 bg-clinical-navy/60 flex items-center justify-center">
            <span className="text-white font-extrabold text-lg">+{overflow}</span>
          </div>
        )}
      </div>
    </div>
  )
}
