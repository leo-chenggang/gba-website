import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'
import { UpdateSiteSettingsSchema } from '@/lib/validators/settings.schema'
import { writeAdminAuditLog } from '@/lib/audit-log'
import { revalidateFor } from '@/lib/cache'

// GET 公开读（仅公开字段；后续按需过滤内部开关/私钥/测试标志）
export const GET = withRouteHandler({
  auth: { mode: 'public' },
  handler: async () => {
    const settings = await prisma.siteSettings.findFirst()
    return NextResponse.json(settings)
  },
})

// POST 管理写（修复 Mass Assignment：Zod .strict() 白名单 + 显式字段映射）
export const POST = withRouteHandler({
  auth: { mode: 'admin', roles: ['SUPER_ADMIN', 'ADMIN'] },
  bodySchema: UpdateSiteSettingsSchema,
  handler: async ({ body, auth, requestId }) => {
    const existing = await prisma.siteSettings.findFirst()
    const settings = existing
      ? await prisma.siteSettings.update({ where: { id: existing.id }, data: body })
      : await prisma.siteSettings.create({ data: body })
    await writeAdminAuditLog({
      requestId,
      auth,
      action: 'UPDATE',
      resourceType: 'SiteSettings',
      resourceId: settings.id,
      afterJson: JSON.stringify({ siteName: settings.siteName }),
    })
    revalidateFor('SiteSettings')
    return NextResponse.json(settings)
  },
})
