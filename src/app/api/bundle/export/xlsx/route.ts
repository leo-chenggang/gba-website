import { NextResponse } from 'next/server'
import { withRouteHandler } from '@/lib/api-handler'
import { ExportBundleRequestSchema } from '@/lib/bundle-export/schema'
import { buildOrderExportSnapshot } from '@/lib/bundle-export/build-snapshot'
import { generateBundleXlsx } from '@/lib/bundle-export/xlsx'
import { writeExportLog, rfc5987Filename, downloadHeaders } from '@/lib/bundle-export/respond'
import type { PlanPeriod } from '@/lib/pricing/bundle-pricing'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export const maxDuration = 15

export const POST = withRouteHandler({
  auth: { mode: 'public' },
  bodySchema: ExportBundleRequestSchema,
  handler: async ({ body, req }) => {
    const started = Date.now()
    const snap = await buildOrderExportSnapshot({
      planPeriod: body.planPeriod as PlanPeriod,
      items: body.items,
      customer: body.customer,
      ddiAcknowledgement: body.ddiAcknowledgement,
      patientContext: body.patientContext,
    })

    const buffer = await generateBundleXlsx(snap)
    await writeExportLog(snap, {
      exportFormat: 'XLSX',
      buffer,
      durationMs: Date.now() - started,
    })

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: downloadHeaders(
        rfc5987Filename(snap.orderRefNo, 'xlsx'),
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ),
    })
  },
})
