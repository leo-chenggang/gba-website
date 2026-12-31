// 慢病权益包频道 · 标准化信任徽章与标识组件库（对齐设计方案 V1.0 §3.3）
// 复用组件：原研/仿制主徽章 · HK 注册号胶囊 · 法定分类标 · 内地名对照 · 剂型微图标 · 规格警示条

// 药品属性主徽章：实心青绿=跨国原研 / 描边深蓝=国际大厂品牌仿制
export function OriginatorBadge({ isOriginator, className = '' }: { isOriginator: boolean; className?: string }) {
  return isOriginator ? (
    <span className={`inline-flex items-center gap-1 bg-clinical-teal text-white text-xs font-bold px-3 py-1 rounded-full ${className}`}>
      跨国原研药 Originator
    </span>
  ) : (
    <span className={`inline-flex items-center gap-1 border border-clinical-navy text-clinical-navy text-xs font-bold px-3 py-1 rounded-full ${className}`}>
      国际大厂品牌仿制药
    </span>
  )
}

// 香港注册核验胶囊（带盾牌图标）
export function HkRegBadge({ regNos, className = '' }: { regNos?: string | null; className?: string }) {
  if (!regNos) return null
  const list = regNos.split(',').filter(Boolean)
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold text-clinical-navy ${className}`}>
      <svg className="w-3.5 h-3.5 text-clinical-teal" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
      {list.map((n) => (
        <span key={n} className="bg-[#EFF6FF] text-status-info px-2 py-0.5 rounded tabular-nums">
          香港注册号 {n.trim()}
        </span>
      ))}
    </span>
  )
}

// 香港法定分类标（POM 处方药 / NP 非处方药）
export function LegalClassBadge({ legalClass, className = '' }: { legalClass?: string | null; className?: string }) {
  if (!legalClass) return null
  const isPom = legalClass === 'POM'
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded ${isPom ? 'bg-clinical-navy/5 text-clinical-navy' : 'bg-clinical-teal/10 text-clinical-teal'} ${className}`}>
      {isPom ? '香港处方药 POM' : '香港非处方药 NP'}
    </span>
  )
}

// 内地名对照标签（浅灰圆角条）
export function MainlandBadge({ mainlandBrand, className = '' }: { mainlandBrand?: string | null; className?: string }) {
  if (!mainlandBrand) return null
  return (
    <span className={`inline-flex items-center text-xs text-gray-500 bg-gray-100 px-2.5 py-0.5 rounded ${className}`}>
      内地常用名：{mainlandBrand}
    </span>
  )
}

// 剂型技术微图标（图标 + 短词）
export function TechIconBadge({ techIcon, className = '' }: { techIcon?: string | null; className?: string }) {
  if (!techIcon) return null
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold text-clinical-teal bg-clinical-teal/8 px-2.5 py-0.5 rounded ${className}`}>
      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z" />
      </svg>
      {techIcon}
    </span>
  )
}

// 规格/人群差异警示条（琥珀色左侧竖条）
export function SpecWarningBar({ warning, className = '' }: { warning?: string | null; className?: string }) {
  if (!warning) return null
  return (
    <div className={`border-l-4 border-status-warn bg-[#FEF3C7] rounded-r-lg px-4 py-3 ${className}`}>
      <div className="flex gap-2">
        <svg className="w-4 h-4 text-status-warn shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
        <p className="text-sm text-[#92400E] leading-relaxed">{warning}</p>
      </div>
    </div>
  )
}

// FDA 黑框警示（医疗红）
export function BlackBoxBar({ warning, className = '' }: { warning?: string | null; className?: string }) {
  if (!warning) return null
  return (
    <div className={`border-l-4 border-status-danger bg-[#FDECEA] rounded-r-lg px-4 py-3 ${className}`}>
      <div className="flex gap-2">
        <svg className="w-4 h-4 text-status-danger shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <div>
          <p className="text-xs font-bold text-status-danger uppercase tracking-wide mb-0.5">FDA 黑框警示</p>
          <p className="text-sm text-[#B71C1C] leading-relaxed">{warning}</p>
        </div>
      </div>
    </div>
  )
}
