// 统一站点配置（单一数据源，消灭散落硬编码域名）
// 05 §一：硬编码域名统一提取至此，读取 NEXT_PUBLIC_SITE_URL || 默认生产域名
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.gbals.hk'

export const SITE_NAME = '港壹医 · 大湾区生命科技有限公司'
export const SITE_NAME_SHORT = '港壹医 · 大湾区生命科技'

export const CONTACT_EMAIL = 'contact@gbals.hk'

export const SITE_LINKS = {
  canonical: SITE_URL,
  sitemap: `${SITE_URL}/sitemap.xml`,
  logo: `${SITE_URL}/android-chrome-512x512.png`,
  pharmacy: 'https://www.gbapharmacy.com',
}
