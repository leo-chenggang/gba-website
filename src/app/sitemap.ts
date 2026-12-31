import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/config/site"
import prisma from "@/lib/prisma"

// 06 §二：动态 sitemap（静态路由 + DB 动态条目，lastModified 用真实 updatedAt）
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/about",
    "/about/company",
    "/about/compliance-credentials",
    "/about/csr",
    "/about/milestones",
    "/rights",
    "/smart-health",
    "/platform",
    "/pairings",
    "/services",
    "/team",
    "/health-info",
    "/health-info/news",
    "/health-info/knowledge",
    "/health-info/policy",
    "/pharmacy",
    "/pharmacy/categories",
    "/pharmacy/prescription",
    "/pharmacy/supplements",
    "/partners",
    "/partners/medical",
    "/partners/industry",
    "/compliance",
    "/compliance/privacy-policy",
    "/compliance/terms-of-service",
    "/compliance/data-security",
    "/compliance/cookie-policy",
    "/contact",
  ]

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date("2026-12-31"),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }))

  // 动态条目：从 DB 并发查询（仅已发布 + 未删除）
  const [families, news, team] = await Promise.all([
    prisma.drugFamily.findMany({
      where: { isActive: true, deletedAt: null, workflowStatus: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    }),
    prisma.newsArticle.findMany({
      where: { isActive: true, status: "PUBLISHED", published: true },
      select: { slug: true, category: true, updatedAt: true },
    }),
    prisma.teamMember.findMany({
      where: { isActive: true, deletedAt: null, workflowStatus: "PUBLISHED" },
      select: { slug: true, category: true, updatedAt: true },
    }),
  ])

  const familyEntries: MetadataRoute.Sitemap = families.map((f) => ({
    url: `${SITE_URL}/rights/${f.slug}`,
    lastModified: f.updatedAt,
    changeFrequency: "monthly",
    priority: 0.9,
  }))

  const newsEntries: MetadataRoute.Sitemap = news.map((n) => ({
    url: `${SITE_URL}/health-info/${n.category}/${n.slug}`,
    lastModified: n.updatedAt,
    changeFrequency: "monthly",
    priority: 0.7,
  }))

  const teamEntries: MetadataRoute.Sitemap = team.map((t) => ({
    url: `${SITE_URL}/team/${t.category}/${t.slug}`,
    lastModified: t.updatedAt,
    changeFrequency: "monthly",
    priority: 0.6,
  }))

  return [...staticEntries, ...familyEntries, ...newsEntries, ...teamEntries]
}
