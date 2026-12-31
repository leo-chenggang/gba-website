import type { MetadataRoute } from "next"
import { SITE_LINKS } from "@/lib/config/site"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // 显式放行 AI 搜索引擎爬虫（GEO 关键）
      { userAgent: "OAI-SearchBot", allow: "/" },
      { userAgent: "GPTBot", allow: "/" },
      { userAgent: "PerplexityBot", allow: "/" },
      { userAgent: "ClaudeBot", allow: "/" },
      { userAgent: "anthropic-ai", allow: "/" },
      { userAgent: "ChatGPT-User", allow: "/" },
      { userAgent: "Google-Extended", allow: "/" },
      { userAgent: "Applebot-Extended", allow: "/" },
      { userAgent: "Bingbot", allow: "/" },
      // 默认规则
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/", "/login/", "/pharmacist/", "/compliance/partner/"],
      },
    ],
    sitemap: SITE_LINKS.sitemap,
  }
}
