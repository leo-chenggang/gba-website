// 统一 section 标题设计语言（对齐世界顶级官网：eyebrow 金色小字 + 深蓝大标题 + 副标题 + 金色分隔线）
// 解决「模块标题视觉不清晰 / 设计感弱」——每个 section 标题统一用此组件
interface Props {
  eyebrow?: string
  title: string
  subtitle?: string
  align?: 'center' | 'left'
}

export default function SectionHeader({ eyebrow, title, subtitle, align = 'center' }: Props) {
  const alignClass = align === 'center' ? 'text-center items-center' : 'text-left items-start'
  return (
    <div className={`flex flex-col ${alignClass} mb-12`}>
      {eyebrow && (
        <p className="text-xs font-bold tracking-[3px] uppercase text-[var(--brand-gold)] mb-3">{eyebrow}</p>
      )}
      <h2 className="text-3xl sm:text-4xl font-bold text-[var(--brand-navy)] leading-tight mb-3">{title}</h2>
      {subtitle && <p className="text-gray-500 max-w-2xl">{subtitle}</p>}
      <div className="w-16 h-1 bg-[var(--brand-gold)] rounded-full mt-4" />
    </div>
  )
}
