import { NextResponse } from 'next/server'
import { withRouteHandler } from '@/lib/api-handler'
import { AppError } from '@/lib/errors'
import { ExportBundleRequestSchema } from '@/lib/bundle-export/schema'
import { buildOrderExportSnapshot } from '@/lib/bundle-export/build-snapshot'
import { generateBundlePdf } from '@/lib/bundle-export/pdf'
import { writeExportLog, rfc5987Filename, downloadHeaders } from '@/lib/bundle-export/respond'
import type { PlanPeriod } from '@/lib/pricing/bundle-pricing'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export const maxDuration = 30

export const POST = withRouteHandler({
  auth: { mode: 'public' },
  bodySchema: ExportBundleRequestSchema,
  handler: async ({ body }) => {
    const started = Date.now()
    const snap = await buildOrderExportSnapshot({
      planPeriod: body.planPeriod as PlanPeriod,
      items: body.items,
      customer: body.customer,
      ddiAcknowledgement: body.ddiAcknowledgement,
      patientContext: body.patientContext,
    })

    let buffer: Buffer
    try {
      buffer = await generateBundlePdf(snap)
    } catch (err) {
      if (err instanceof Error && err.message === 'EXPORT_BUSY') {
        throw new AppError('EXPORT_BUSY', '导出服务繁忙，请稍后重试', 503)
      }
      throw err
    }

    await writeExportLog(snap, {
      exportFormat: 'PDF',
      buffer,
      durationMs: Date.now() - started,
    })

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: downloadHeaders(
        rfc5987Filename(snap.orderRefNo, 'pdf'),
        'application/pdf'
      ),
    })
  },
})
