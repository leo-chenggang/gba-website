import Link from 'next/link'

interface Props {
  title: string
  titleEn?: string | null
  description?: string | null
  imageUrl?: string | null
  href: string
}

export default function ServiceCard({ title, titleEn, description, imageUrl, href }: Props) {
  return (
    <Link
      href={href}
      className="group h-full bg-white rounded-xl border border-gray-100 p-6 hover:shadow-lg hover:border-[#C9A84C]/30 transition-all"
    >
      {imageUrl && (
        <img loading="lazy" decoding="async" src={imageUrl} alt={title} className="w-12 h-12 mb-4 rounded-lg object-contain" />
      )}
      <h3 className="text-lg font-semibold text-gray-800 mb-1 group-hover:text-[#0A2647] transition-colors">
        {title}
      </h3>
      {titleEn && <p className="text-xs text-gray-600 mb-2">{titleEn}</p>}
      {description && <p className="text-sm text-gray-500 line-clamp-2">{description}</p>}
    </Link>
  )
}