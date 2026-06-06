import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  metadataBase: new URL("https://www.gbalifescience.cn"),
  title: {
    default: "GBA Life Science — 大湾区生命科技",
    template: "%s | GBA Life Science",
  },
  description: "连接粤港澳大湾区优质医疗资源，提供跨境远程问诊、药品配送、健康管理等一站式医疗服务。",
  keywords: "大湾区, 粤港澳, 跨境医疗, 远程问诊, 药品配送, 香港医生, 互联网医院, 健康管理",
  authors: [{ name: "GBA Life Science" }],
  openGraph: {
    type: "website",
    locale: "zh_HK",
    siteName: "GBA Life Science",
    title: "GBA Life Science — 连接大湾区优质医疗资源",
    description: "跨境远程问诊、药品配送、健康管理一站式医疗服务",
    images: "/images/og-image.jpg",
  },
  twitter: {
    card: "summary_large_image",
    title: "GBA Life Science — 连接大湾区优质医疗资源",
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
      </head>
      <body className="min-h-full flex flex-col bg-white text-gray-900">
        {children}
      </body>
    </html>
  )
}
