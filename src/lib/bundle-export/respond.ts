import crypto from 'node:crypto'
import prisma from '@/lib/prisma'
import type { OrderExportSnapshot } from './build-snapshot'

// ════════════════════════════════════════════════════════════════
// P2_08 导出响应公共逻辑：BundleExportLog 审计写入 + RFC 5987 下载头
// ════════════════════════════════════════════════════════════════

export function centsOf(yuan: number): number {
  return Math.round(yuan * 100)
}

export async function writeExportLog(
  snap: OrderExportSnapshot,
  args: {
    exportFormat: 'PDF' | 'XLSX'
    buffer: Buffer
    durationMs: number
    clientIpHash?: string
  }
): Promise<void> {
  const fileSha256 = crypto.createHash('sha256').update(args.buffer).digest('hex')
  await prisma.bundleExportLog.create({
    data: {
      orderRefNo: snap.orderRefNo,
      exportFormat: args.exportFormat,
      partnerDisplayName: snap.partnerDisplayName,
      subtotalCents: centsOf(snap.pricing.productSubtotalCny),
      consultationCents: centsOf(snap.pricing.consultationFeeCny),
      shippingCents: centsOf(snap.pricing.shippingFeeCny),
      grandTotalCents: centsOf(snap.pricing.grandTotalCny),
      skuCodes: snap.itemsDetail.map((i) => i.skuCode).join(','),
      pendingReviewSkus: snap.pendingReviewSkus.join(',') || null,
      warningSnapshotJson: JSON.stringify(snap.ddi),
      highestRiskLevel: snap.ddi.highestRiskLevel,
      acknowledgedAt: snap.acknowledgedAt,
      ackCheckboxVersion: snap.ddi.requiresAck ? snap.ddi.ackCheckboxVersion : null,
      pharmacistReviewRequired: snap.ddi.pharmacistReviewRequired,
      fileSha256,
      fileSizeBytes: args.buffer.length,
      durationMs: args.durationMs,
      clientIpHash: args.clientIpHash ?? null,
    },
  })
}

export function rfc5987Filename(orderRefNo: string, ext: 'pdf' | 'xlsx'): string {
  const rawName = `港壹医选包下单_${orderRefNo}.${ext}`
  const encoded = encodeURIComponent(rawName)
  return `attachment; filename="gbals_order_${orderRefNo}.${ext}"; filename*=UTF-8''${encoded}`
}

export function downloadHeaders(
  filename: string,
  contentType: string
): Record<string, string> {
  return {
    'Content-Type': contentType,
    'Content-Disposition': filename,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store, private',
  }
}
