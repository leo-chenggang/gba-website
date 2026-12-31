// 可视化实物配对清单（Visual Packing List）
// 横向卡片栏：64×64 缩略图 + 品类标签 + 名称 + HK号 + 盒数 + 查看档案锚点
const CATEGORY_META: Record<string, { label: string; color: string; bg: string }> = {
  rx: { label: '处方药', color: '#DC2626', bg: '#FEF2F2' },
  device: { label: '器械', color: '#00A896', bg: '#E6F7F5' },
  supplement: { label: '膳食补充', color: '#D97706', bg: '#FFF7ED' },
  otc: { label: 'OTC', color: '#0D2B4E', bg: '#F1F5F9' },
}

export type PackItem = {
  name: string
  imageUrl?: string | null
  hkRegNo?: string | null
  category: string
  count?: string
  anchorId?: string
}

export default function VisualPackingList({ items, total }: { items: PackItem[]; total: number }) {
  if (!items.length) return null

  return (
    <div className="bg-white/80 rounded-2xl border border-gray-100 p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-bold tracking-[1px] text-clinical-teal uppercase">What's in the bundle</p>
        <span className="text-xs text-gray-400">共 {total} 款配对产品</span>
      </div>
      <div className="flex flex-wrap gap-3">
        {items.map((it, i) => {
          const meta = CATEGORY_META[it.category] || CATEGORY_META.rx
          return (
            <a
              key={`${it.name}-${i}`}
              href={it.anchorId ? `#${it.anchorId}` : undefined}
              className="flex items-center gap-2.5 min-w-[180px] max-w-[240px] bg-[#F6F8FA] rounded-xl border border-gray-100 p-2 hover:border-clinical-teal transition-colors group"
            >
              {/* 64×64 缩略图 */}
              <div className="w-16 h-16 shrink-0 rounded-lg overflow-hidden bg-white border border-gray-100 flex items-center justify-center">
                {it.imageUrl ? (
                  <img src={it.imageUrl} alt={it.name} className="w-full h-full object-contain" loading="lazy" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-center px-1">
                    <span className="text-[9px] font-bold" style={{ color: meta.color }}>{meta.label}</span>
                    <span className="text-[8px] text-gray-400 mt-0.5">实盒更新中</span>
                  </div>
                )}
              </div>
              {/* 名称 + 信息 */}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-clinical-navy truncate leading-tight">{it.name}</p>
                {it.hkRegNo && <p className="text-[10px] text-gray-400 mt-0.5">{it.hkRegNo}</p>}
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold" style={{ color: meta.color, background: meta.bg }}>{meta.label}</span>
                  {it.count && <span className="text-[10px] text-gray-500">{it.count}</span>}
                </div>
              </div>
            </a>
          )
        })}
      </div>
    </div>
  )
}
