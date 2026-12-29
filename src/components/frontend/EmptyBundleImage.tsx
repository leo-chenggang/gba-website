// 无图标准化医疗占位卡（Zero-Broken-Image Policy）
// 浅雾灰底 + 深海医蓝顶条 + 港版药名 + 剂量规格 + HK 号 + 原研/仿制标 + 实盒影像更新中
export default function EmptyBundleImage({
  name,
  hkRegNo,
  dosage,
  isOriginator,
  className = '',
}: {
  name: string
  hkRegNo?: string | null
  dosage?: string | null
  isOriginator?: boolean | null
  className?: string
}) {
  return (
    <div className={`w-full h-full flex flex-col bg-[#F6F8FA] ${className}`}>
      {/* 深海医蓝顶条 */}
      <div className="h-1.5 bg-[#0F2D52] w-full shrink-0" />
      <div className="flex-1 flex flex-col items-center justify-center text-center px-3 py-4">
        <span className="w-9 h-9 rounded-lg bg-[#0F2D52]/8 text-[#0F2D52] flex items-center justify-center mb-2 text-sm font-bold">
          {isOriginator ? '原研' : '仿制'}
        </span>
        <p className="text-sm font-bold text-[#0F2D52] leading-snug line-clamp-2">{name}</p>
        {dosage && <p className="text-xs text-[#0F2D52]/70 mt-0.5">{dosage}</p>}
        {hkRegNo && <p className="text-[11px] text-[#0E7C7B] font-mono mt-1">{hkRegNo}</p>}
        <span className="mt-2 text-[10px] text-gray-400 border border-gray-200 rounded-full px-2 py-0.5">
          实盒影像更新中
        </span>
      </div>
    </div>
  )
}
