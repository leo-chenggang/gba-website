import { z } from 'zod'
import { NextResponse } from 'next/server'
import { withRouteHandler } from '@/lib/api-handler'
import { updateOrg, deleteOrg } from '@/lib/gate/partner-admin'
import prisma from '@/lib/prisma'

const UpdateSchema = z.object({
  displayName: z.string().min(1).max(64).optional(),
  shortName: z.string().max(32).optional(),
  brandName: z.string().max(64).optional(),
  logoUrl: z.string().url().nullable().optional(),
  primaryColor: z.string().max(7).nullable().optional(),
  accentColor: z.string().max(7).nullable().optional(),
  allowedSkuIds: z.string().nullable().optional(),
  welcomeMessage: z.string().max(500).nullable().optional(),
  supportPhone: z.string().max(32).nullable().optional(),
  coBrandEnabled: z.boolean().optional(),
  coBrandRoleText: z.string().max(64).nullable().optional(),
  status: z.enum(['PENDING', 'ACTIVE', 'SUSPENDED', 'TERMINATED']).optional(),
}).strict()

// GET /api/admin/partner-orgs/[id] → 机构详情（含码列表）
export const GET = withRouteHandler({
  auth: { mode: 'admin', permission: 'partner_org:read' },
  handler: async ({ params }) => {
    const org = await prisma.partnerOrganization.findUnique({
      where: { id: params.id },
      include: {
        accessCodes: { orderBy: { createdAt: 'desc' } },
        _count: { select: { accessCodes: true, deviceSessions: true } },
      },
    })
    if (!org) return NextResponse.json({ ok: false, error: { code: 'NOT_FOUND', message: '机构不存在' } }, { status: 404 })
    return { org }
  },
})

// PUT /api/admin/partner-orgs/[id] → 更新机构
export const PUT = withRouteHandler({
  auth: { mode: 'admin', permission: 'partner_org:update' },
  bodySchema: UpdateSchema,
  handler: async ({ body, params }) => {
    await updateOrg(params.id, body)
    return { ok: true }
  },
})

// DELETE /api/admin/partner-orgs/[id] → 删除机构（级联删码/会话）
export const DELETE = withRouteHandler({
  auth: { mode: 'admin', permission: 'partner_org:delete' },
  handler: async ({ params, auth }) => {
    await deleteOrg(params.id, auth.actorId)
    return { ok: true }
  },
})
