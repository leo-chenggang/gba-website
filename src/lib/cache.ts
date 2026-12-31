import { revalidatePath, revalidateTag } from 'next/cache'

// 缓存一致性矩阵（02 §七）：后台写操作在事务提交之后调用，保证前台/API 缓存即时失效
// 铁律：严禁在 prisma.$transaction 内部调用（10 §二：先提交事务，再在事务外 revalidate）

// Next.js 16 revalidateTag 需显式 profile 参数；{ expire: 0 } = 立即失效
const IMMEDIATE_EXPIRE = { expire: 0 }

export type RevalidatableEntity =
  | 'SiteSettings'
  | 'HeroBanner'
  | 'DrugFamily'
  | 'RightsSku'
  | 'NewsArticle'
  | 'TeamMember'
  | 'Partner'
  | 'ServiceSection'
  | 'ReferralPartner'

export function revalidateFor(entity: RevalidatableEntity, orgCode?: string): void {
  switch (entity) {
    case 'SiteSettings':
      revalidateTag('settings', IMMEDIATE_EXPIRE)
      revalidatePath('/', 'layout')
      break
    case 'HeroBanner':
      revalidateTag('home', IMMEDIATE_EXPIRE)
      revalidatePath('/', 'page')
      break
    case 'DrugFamily':
      revalidateTag('drugs', IMMEDIATE_EXPIRE)
      revalidatePath('/rights', 'page')
      revalidatePath('/rights/[slug]', 'page')
      revalidatePath('/pharmacy', 'page')
      revalidatePath('/sitemap.xml', 'page')
      break
    case 'RightsSku':
      revalidateTag('rights', IMMEDIATE_EXPIRE)
      revalidatePath('/rights', 'page')
      revalidatePath('/rights/[slug]', 'page')
      revalidatePath('/sitemap.xml', 'page')
      break
    case 'NewsArticle':
      revalidateTag('news', IMMEDIATE_EXPIRE)
      revalidatePath('/health-info', 'page')
      revalidatePath('/health-info/news/[slug]', 'page')
      revalidatePath('/sitemap.xml', 'page')
      break
    case 'TeamMember':
      revalidateTag('team', IMMEDIATE_EXPIRE)
      revalidatePath('/team', 'page')
      revalidatePath('/about', 'page')
      break
    case 'Partner':
      revalidateTag('partners', IMMEDIATE_EXPIRE)
      revalidatePath('/partners', 'page')
      break
    case 'ServiceSection':
      revalidateTag('services', IMMEDIATE_EXPIRE)
      revalidatePath('/services', 'page')
      break
    case 'ReferralPartner':
      revalidateTag(orgCode ? `org:${orgCode}` : 'orgs', IMMEDIATE_EXPIRE)
      revalidatePath('/', 'layout')
      break
  }
}
