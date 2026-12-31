'use client'

// 07 §3.2：可交互权威溯源卡片（升级纯文本 Citation）
// 展示药品通用名/商品名、香港注册号（仅 VERIFIED 绿标 / PENDING_REVIEW 中性「复核中」）、
// 来源文件标题、最后复核时间；点击触发 BehaviorEvent(AI_CITATION_CLICK)

export interface CitationCardProps {
  index: number
  genericName?: string
  brandName?: string
  hkRegNo?: string
  hkRegNoStatus?: 'VERIFIED' | 'PENDING_REVIEW' | 'FROZEN' | string
  sourceTitle?: string
  updatedAt?: string | Date | null
  sessionId?: string
  onCitationClick?: (index: number) => void
}

export default function CitationCard({
  index,
  genericName,
  brandName,
  hkRegNo,
  hkRegNoStatus,
  sourceTitle,
  updatedAt,
  sessionId,
  onCitationClick,
}: CitationCardProps) {
  const handleClick = () => {
    onCitationClick?.(index)
    // 触发行为事件（异步，不阻塞 UI）
    if (sessionId) {
      fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          eventType: 'AI_CITATION_CLICK',
          entityType: 'DrugFamily',
          entityId: genericName || brandName || String(index),
        }),
      }).catch(() => {})
    }
  }

  const verified = hkRegNoStatus === 'VERIFIED'

  return (
    <button
      onClick={handleClick}
      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 px-2 py-1 text-xs text-gray-700 transition-colors"
      aria-label={`引用 ${index}：${brandName || genericName || sourceTitle || ''}`}
    >
      <sup className="text-brand-navy font-semibold">[{index}]</sup>
      <span className="font-medium">{brandName || genericName || sourceTitle || '来源'}</span>
      {hkRegNo && (
        <span
          className={`inline-flex items-center gap-1 rounded px-1 py-0.5 text-[11px] ${
            verified ? 'bg-status-success/10 text-status-success' : 'bg-gray-100 text-gray-500'
          }`}
        >
          {verified ? '✓' : '·'} {verified ? '已核验' : '复核中'} {hkRegNo}
        </span>
      )}
      {updatedAt && (
        <span className="text-gray-400">
          {typeof updatedAt === 'string' ? updatedAt : updatedAt.toLocaleDateString('zh-HK')}
        </span>
      )}
    </button>
  )
}
