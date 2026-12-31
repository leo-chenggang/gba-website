import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import prisma from '@/lib/prisma'
import { formatCoBrandText } from '@/lib/cobrand'
import { getOrgByCode } from '@/lib/org-theme'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// POST /api/tickets → 创建药学协作工单（patient 需 org_code；doctor 免）
// 工单编号：PT-YYYYMMDD-XXXX（客户）/ DR-YYYYMMDD-XXXX（医生学术）
function genTicketNo(prefix: 'PT' | 'DR'): string {
  const d = new Date()
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  const rand = Math.floor(1000 + Math.random() * 9000)
  return `${prefix}-${ymd}-${rand}`
}

export async function POST(req: NextRequest) {
  let body: {
    mode?: string
    drugFamilyId?: number
    skuId?: number
    safetyQuizJson?: string
    messagesJson?: string
    doctorInfo?: { name?: string; hospital?: string; contact?: string }
  }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: '请求格式错误' }, { status: 400 })
  }

  const mode = body.mode === 'doctor' ? 'doctor' : 'patient'

  // 通道鉴权：patient 需有效 org_code；doctor 免
  let orgCode: string | null = null
  let orgNameSnapshot: string | null = null
  let coBrandLabelSnapshot: string | null = null
  if (mode === 'patient') {
    const cookieStore = await cookies()
    const org = await getOrgByCode(cookieStore.get('org_code')?.value)
    if (!org) {
      return NextResponse.json({ error: '请先绑定机构管理码' }, { status: 403 })
    }
    orgCode = cookieStore.get('org_code')?.value ?? null
    orgNameSnapshot = org.displayName
    coBrandLabelSnapshot = formatCoBrandText(org.displayName)
  } else {
    orgCode = 'DOCTOR_PORTAL'
  }

  const ticketNo = genTicketNo(mode === 'doctor' ? 'DR' : 'PT')

  const ticket = await prisma.consultationTicket.create({
    data: {
      ticketNo,
      orgCode,
      orgNameSnapshot,
      coBrandLabelSnapshot,
      conversationMode: mode,
      triageLevel: 'L2', // 工单进入人工审签队列
      drugFamilyId: body.drugFamilyId ? Number(body.drugFamilyId) : null,
      skuId: body.skuId ? Number(body.skuId) : null,
      doctorName: mode === 'doctor' ? body.doctorInfo?.name || null : null,
      doctorHospital: mode === 'doctor' ? body.doctorInfo?.hospital || null : null,
      doctorContact: mode === 'doctor' ? body.doctorInfo?.contact || null : null,
      safetyQuizJson: body.safetyQuizJson || null,
      messagesJson: body.messagesJson || '[]',
      status: 'PENDING_TRIAGE',
      priority: 2,
      slaDueAt: new Date(Date.now() + 10 * 60 * 1000), // L2 目标 10 分钟内签发
    },
  })

  return NextResponse.json({
    ticketNo: ticket.ticketNo,
    triageLevel: ticket.triageLevel,
    status: ticket.status,
    slaMinutes: 10,
    immediateGuidance: '您的安全问卷与摘要已同步至香港注册药剂师工作台，预计 10 分钟内出具人工审核意见。',
  })
}
