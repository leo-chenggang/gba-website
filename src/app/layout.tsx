import type { Metadata } from "next"
import "./globals.css"
import VisitorTracker from "@/components/frontend/VisitorTracker"

export const metadata: Metadata = {
  metadataBase: new URL("https://www.gbalifescience.cn"),
  title: {
    default: "广州南沙信兴互联网医院 - 港壹医",
    template: "%s | 广州南沙信兴互联网医院",
  },
  description: "连接粤港澳大湾区优质医疗资源，提供香港医生跨境远程问诊、香港原产地药品配送、健康管理、内地药品香港注册上市辅导等一站式医疗服务。",
  keywords: "大湾区, 粤港澳, 跨境医疗, 远程问诊, 药品配送, 香港医生, 互联网医院, 健康管理, 广州南沙信兴互联网医院",
  authors: [{ name: "广州南沙信兴互联网医院" }],
  openGraph: {
    type: "website",
    locale: "zh_HK",
    siteName: "广州南沙信兴互联网医院",
    title: "广州南沙信兴互联网医院 - 港壹医",
    description: "跨境远程问诊、药品配送、健康管理一站式医疗服务",
    images: "/images/og-image.jpg",
  },
  twitter: {
    card: "summary_large_image",
    title: "广州南沙信兴互联网医院 - 港壹医",
    description: "跨境远程问诊、药品配送、健康管理一站式医疗服务",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://www.gbalifescience.cn",
  },
}

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "MedicalOrganization",
  "name": "广州南沙信兴互联网医院",
  "alternateName": "港壹医 · 大湾区生命科技",
  "url": "https://www.gbalifescience.cn",
  "logo": "https://www.gbalifescience.cn/uploads/logo/de20d785-8f82-49b8-8874-4e9a785d4bee.png",
  "description": "連接粵港澳大灣區優質醫療資源，提供跨境遠程問診、香港原產地藥品配送、健康管理的一站式醫療服務平台。",
  "medicalSpecialty": "CrossBorderHealthcare",
  "areaServed": ["Hong Kong", "Guangdong", "Greater Bay Area"],
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "customer service",
    "email": "contact@gbalifescience.cn",
  },
  "sameAs": ["https://www.gbalifescience.cn", "https://www.gbapharmacy.com"],
}

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "广州南沙信兴互联网医院",
  "url": "https://www.gbalifescience.cn",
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-white text-gray-900">
        <VisitorTracker />
        {children}
      </body>
    </html>
  )
}
