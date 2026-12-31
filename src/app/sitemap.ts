import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/config/site"

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_URL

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

  return staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  })) as MetadataRoute.Sitemap
}
