import type { Metadata } from "next"
import "./globals.css"
import VisitorTracker from "@/components/frontend/VisitorTracker"
import { SITE_URL, SITE_LINKS, CONTACT_EMAIL } from "@/lib/config/site"
import { cookies } from "next/headers"
import { resolveSession } from "@/lib/gate/auth-server"
import { formatCoBrandTitle } from "@/lib/cobrand"

// P3_02 触点9：动态 title 联名（读机构码会话 → 机构名 × 双背书 ｜ 港壹医；爬虫无会话回退双背书）
export async function generateMetadata(): Promise<Metadata> {
  const siteTitle = "港壹医 · 大湾区生命科技有限公司"
  let coBrandTitle: string | null = null
  try {
    const pgCookieName = process.env.NODE_ENV === "production" ? "__Host-gbals_pg" : "gbals_pg_dev"
    const pgToken = (await cookies()).get(pgCookieName)?.value
    if (pgToken) {
      const session = await resolveSession(pgToken)
      if (session?.coBrandEnabled && session.orgName) coBrandTitle = formatCoBrandTitle(session.orgName)
    }
  } catch { /* 忽略 metadata 读取异常，回退默认 title */ }
  const defaultTitle = coBrandTitle || siteTitle
  return {
  metadataBase: new URL(SITE_URL),
  title: {
    default: defaultTitle,
    template: `%s | ${defaultTitle}`,
  },
  description: "连接粤港澳大湾区优质医疗资源，提供香港医生跨境远程问诊、香港原产地药品配送、健康管理、内地药品香港注册上市辅导等一站式医疗服务。",
  keywords: "大湾区, 粤港澳, 跨境医疗, 远程问诊, 药品配送, 香港医生, 互联网医院, 健康管理, 大湾区生命科技, 港壹医",
  authors: [{ name: "大湾区生命科技有限公司" }],
  openGraph: {
    type: "website",
    locale: "zh_HK",
    siteName: "港壹医 · 大湾区生命科技有限公司",
    title: "港壹医 · 大湾区生命科技有限公司",
    description: "跨境远程问诊、药品配送、健康管理一站式医疗服务",
    images: "/images/og-image.jpg",
  },
  twitter: {
    card: "summary_large_image",
    title: "港壹医 · 大湾区生命科技有限公司",
    description: "跨境远程问诊、药品配送、健康管理一站式医疗服务",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: SITE_URL,
  },
  }
}

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "MedicalOrganization",
  "name": "大湾区生命科技有限公司",
  "alternateName": "港壹医 · 大湾区生命科技",
  "url": SITE_URL,
  "logo": SITE_LINKS.logo,
  "description": "連接粵港澳大灣區優質醫療資源，提供跨境遠程問診、香港原產地藥品配送、健康管理的一站式醫療服務平台。",
  "medicalSpecialty": "CrossBorderHealthcare",
  "areaServed": ["Hong Kong", "Guangdong", "Greater Bay Area"],
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "customer service",
    "email": CONTACT_EMAIL,
  },
  "sameAs": [SITE_URL, SITE_LINKS.pharmacy],
}

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "港壹医 · 大湾区生命科技有限公司",
  "url": SITE_URL,
  "inLanguage": "zh-HK",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="zh-HK" className="h-full antialiased">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/svg+xml" href="/uploads/logo/gangyi-mark.svg" />
        <link rel="apple-touch-icon" href="/uploads/logo/gangyi-mark.svg" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema).replace(/</g, '\\u003c') }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema).replace(/</g, '\\u003c') }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-white text-gray-900">
        <VisitorTracker />
        {children}
      </body>
    </html>
  )
}
