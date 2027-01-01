import { z } from 'zod'
import { NextResponse } from 'next/server'
import { withRouteHandler } from '@/lib/api-handler'
import { createOrg, listOrgs } from '@/lib/gate/partner-admin'

const CreateSchema = z.object({
  displayName: z.string().min(1).max(64),
  shortName: z.string().max(32).optional(),
  slug: z.string().max(64).optional(),
  brandName: z.string().max(64).optional(),
  logoUrl: z.string().url().nullable().optional(),
  primaryColor: z.string().max(7).nullable().optional(),
  accentColor: z.string().max(7).nullable().optional(),
  allowedSkuIds: z.string().nullable().optional(),
  welcomeMessage: z.string().max(500).nullable().optional(),
  supportPhone: z.string().max(32).nullable().optional(),
  coBrandEnabled: z.boolean().optional(),
  coBrandRoleText: z.string().max(64).nullable().optional(),
  status: z.enum(['PENDING', 'ACTIVE']).optional(),
  initialCode: z.string().max(64).nullable().optional(),
}).strict()

// GET /api/admin/partner-orgs → 机构组织列表
export const GET = withRouteHandler({
  auth: { mode: 'admin', permission: 'partner_org:read' },
  handler: async ({ query }) => {
    const orgs = await listOrgs()
    return { orgs }
  },
})

// POST /api/admin/partner-orgs → 创建机构组织
export const POST = withRouteHandler({
  auth: { mode: 'admin', permission: 'partner_org:create' },
  bodySchema: CreateSchema,
  handler: async ({ body, auth }) => {
    const org = await createOrg(body, auth.actorId)
    return NextResponse.json({ ok: true, data: org }, { status: 201 })
  },
})
