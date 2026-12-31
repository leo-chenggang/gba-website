import Link from 'next/link'

interface Props {
  name: string
  title: string
  category: string
  photoUrl?: string | null
  specialties?: string | null
  slug: string
}

export default function TeamCard({ name, title, category, photoUrl, specialties, slug }: Props) {
  const catPath = category === '管理团队' ? 'management' : category === '顾问团队' ? 'advisors' : 'medical'

  return (
    <Link
      href={`/team/${catPath}/${slug}`}
      className="group bg-white rounded-xl border border-gray-100 p-6 hover:shadow-lg hover:border-[var(--brand-gold)]/30 transition-all text-center"
    >
      <div className="w-32 h-32 mx-auto mb-4 rounded-2xl bg-gray-100 overflow-hidden flex items-center justify-center">
        {photoUrl ? (
          <img loading="lazy" decoding="async" src={photoUrl} alt={name} className="max-w-full max-h-full object-contain" />
        ) : (
          <div className="text-gray-400 text-4xl">👤</div>
        )}
      </div>
      <h3 className="font-semibold text-gray-800 group-hover:text-[var(--brand-navy)] transition-colors">{name}</h3>
      <p className="text-sm text-brand-blue mb-2">{title}</p>
      {specialties && (
        <div className="flex flex-wrap justify-center gap-1">
          {specialties.split(',').slice(0, 3).map((s) => (
            <span key={s} className="px-2 py-0.5 bg-[#F4F7FB] text-[var(--brand-navy)] text-xs rounded-full">
              {s.trim()}
            </span>
          ))}
        </div>
      )}
    </Link>
  )
}
