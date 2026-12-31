export default function PageBanner({
  title,
  subtitle,
  bgColor = 'from-[var(--brand-navy)] via-brand-navy-soft to-brand-blue',
}: {
  title: string
  subtitle?: string
  bgColor?: string
}) {
  return (
    <section className={`relative bg-gradient-to-br ${bgColor} text-white overflow-hidden`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-3">
            {title}
          </h1>
          {subtitle && (
            <h2 className="text-base sm:text-lg text-gray-300 font-light tracking-wide uppercase">
              {subtitle}
            </h2>
          )}
        </div>
      </div>
      {/* 底部渐变过渡到白色 */}
      <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-white to-transparent" />
    </section>
  )
}
