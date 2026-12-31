import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import ExcelJS from 'exceljs'
import { withRouteHandler } from '@/lib/api-handler'
import { writeAdminAuditLog } from '@/lib/audit-log'

// 联络信息统一导出 Excel —— 4 个联络入口各一个 sheet，集成下载
// 逆向方法論（世界頂級 CRM/Notion 導出）：後端生成多 sheet .xlsx，前端點擊下載
// exceljs（MIT 許可，避開 SheetJS AGPL）

const STATUS_APPT: Record<string, string> = { pending: '待跟進', contacted: '已聯絡', closed: '已關閉' }
const STATUS_PROC: Record<string, string> = { pending: '待報價', quoted: '已報價', closed: '已關閉' }
const STATUS_INQ: Record<string, string> = { pending: '待聯繫', contacted: '已聯繫', referred: '已轉介', closed: '已關閉' }

const fmt = (d: Date | string) => (d ? new Date(d).toLocaleString('zh-HK') : '')

export const GET = withRouteHandler({
  auth: { mode: 'admin', roles: ['SUPER_ADMIN', 'ADMIN'] },
  handler: async ({ auth, requestId }) => {
  const [contacts, appointments, procurements, inquiries] = await Promise.all([
    prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.aestheticAppointment.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.procurementInquiry.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.rightPackageInquiry.findMany({ orderBy: { createdAt: 'desc' } }),
  ])

  const wb = new ExcelJS.Workbook()
  wb.creator = 'GBA Life Science'
  wb.created = new Date()

  const headerStyle = { font: { bold: true, color: { argb: 'FFFFFFFF' } }, fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0A2647' } } } as const

  // Sheet 1: 联系我们
  const ws1 = wb.addWorksheet('联系我们')
  ws1.columns = [
    { header: '姓名', key: 'name', width: 15 },
    { header: '邮箱', key: 'email', width: 24 },
    { header: '留言内容', key: 'message', width: 40 },
    { header: '机构代码', key: 'referralOrg', width: 14 },
    { header: '推荐人', key: 'referralName', width: 14 },
    { header: '提交时间', key: 'createdAt', width: 20 },
  ]
  contacts.forEach((c) => ws1.addRow({ name: c.name, email: c.email, message: c.message, referralOrg: c.referralOrg || '', referralName: c.referralName || '', createdAt: fmt(c.createdAt) }))

  // Sheet 2: 预约咨询
  const ws2 = wb.addWorksheet('预约咨询')
  ws2.columns = [
    { header: '姓名', key: 'name', width: 15 },
    { header: '电话', key: 'phone', width: 16 },
    { header: '感兴趣服务', key: 'service', width: 14 },
    { header: '咨询意向', key: 'interest', width: 20 },
    { header: '备注', key: 'message', width: 30 },
    { header: '机构代码', key: 'referralOrg', width: 14 },
    { header: '推荐人', key: 'referralName', width: 14 },
    { header: '状态', key: 'status', width: 10 },
    { header: '提交时间', key: 'createdAt', width: 20 },
  ]
  appointments.forEach((a) => ws2.addRow({ name: a.name, phone: a.phone || '', service: a.service || '', interest: a.interest || '', message: a.message || '', referralOrg: a.referralOrg || '', referralName: a.referralName || '', status: STATUS_APPT[a.status] || a.status, createdAt: fmt(a.createdAt) }))

  // Sheet 3: 合作方采购
  const ws3 = wb.addWorksheet('合作方采购')
  ws3.columns = [
    { header: '公司名称', key: 'companyName', width: 22 },
    { header: '联系人', key: 'contactName', width: 14 },
    { header: '电话', key: 'phone', width: 16 },
    { header: '邮箱', key: 'email', width: 22 },
    { header: '微信', key: 'wechat', width: 16 },
    { header: '类别', key: 'category', width: 12 },
    { header: '采购明细', key: 'items', width: 40 },
    { header: '数量/规模', key: 'quantity', width: 16 },
    { header: '备注', key: 'message', width: 24 },
    { header: '机构代码', key: 'referralOrg', width: 14 },
    { header: '推荐人', key: 'referralName', width: 14 },
    { header: '状态', key: 'status', width: 10 },
    { header: '提交时间', key: 'createdAt', width: 20 },
  ]
  const CAT: Record<string, string> = { product: '醫美產品', package: '權益包', mixed: '混合' }
  procurements.forEach((p) => ws3.addRow({ companyName: p.companyName, contactName: p.contactName, phone: p.phone || '', email: p.email || '', wechat: p.wechat || '', category: CAT[p.category] || p.category, items: p.items, quantity: p.quantity || '', message: p.message || '', referralOrg: p.referralOrg || '', referralName: p.referralName || '', status: STATUS_PROC[p.status] || p.status, createdAt: fmt(p.createdAt) }))

  // Sheet 4: 权益包意向登记
  const ws4 = wb.addWorksheet('权益包意向登记')
  ws4.columns = [
    { header: '姓名', key: 'name', width: 15 },
    { header: '电话', key: 'phone', width: 16 },
    { header: '城市', key: 'city', width: 12 },
    { header: '服务方向', key: 'serviceInterest', width: 18 },
    { header: '周期', key: 'period', width: 10 },
    { header: '家人代询', key: 'familyHelp', width: 10 },
    { header: '健康问题', key: 'healthConcern', width: 30 },
    { header: '既往病历', key: 'hasRecords', width: 10 },
    { header: '机构代码', key: 'referralOrg', width: 14 },
    { header: '推荐人', key: 'referralName', width: 14 },
    { header: '状态', key: 'status', width: 10 },
    { header: '提交时间', key: 'createdAt', width: 20 },
  ]
  inquiries.forEach((i) => ws4.addRow({ name: i.name, phone: i.phone || '', city: i.city || '', serviceInterest: i.serviceInterest || '', period: i.period || '', familyHelp: i.familyHelp ? '是' : '否', healthConcern: i.healthConcern || '', hasRecords: i.hasRecords === null ? '' : i.hasRecords ? '有' : '無', referralOrg: i.referralOrg, referralName: i.referralName || '', status: STATUS_INQ[i.status] || i.status, createdAt: fmt(i.createdAt) }))

  // 表头样式
  ;[ws1, ws2, ws3, ws4].forEach((ws) => {
    const row = ws.getRow(1)
    row.font = headerStyle.font
    row.fill = headerStyle.fill
  })

  const buffer = await wb.xlsx.writeBuffer()
  await writeAdminAuditLog({
    requestId,
    auth,
    action: 'EXPORT',
    resourceType: 'Lead',
    afterJson: JSON.stringify({ contacts: contacts.length, appointments: appointments.length, procurements: procurements.length, inquiries: inquiries.length }),
  })
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  return new NextResponse(buffer as ArrayBuffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="leads-${date}.xlsx"`,
    },
  })
  },
})
