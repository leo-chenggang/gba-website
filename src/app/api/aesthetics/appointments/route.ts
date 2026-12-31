import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getClientIp, hashIp } from '@/lib/spam-guard'

// 醫美預約諮詢 —— 前台公開提交 + 後台查詢/跟進（閉環）
// 生產級防護：蜜罐防 bot + 服務端長度校驗 + 每 IP 每小時限流（防刷）

// 每 IP 每小時最大提交次數
const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000

// GET — 後台查詢全部預約（按建立時間倒序）
export async function GET() {
  const list = await prisma.aestheticAppointment.findMany({
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(list)
}

// POST — 前台提交預約諮詢（閉環落庫 + 防護）
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, phone, service, interest, message, referralOrg, referralName, website } = body || {}

    // 蜜罐：隱藏欄位，機器人會自動填寫 → 靜默吞掉（回 200，不提示，避免被識破）
    if (website && String(website).trim().length > 0) {
      return NextResponse.json({ ok: true })
    }

    // 服務端長度校驗（防過長輸入 / 濫用，前端 maxLength 為第一道、此為兜底）
    const nameS = String(name || '').trim()
    if (!nameS) return NextResponse.json({ error: '請填寫姓名' }, { status: 400 })
    if (nameS.length > 50) return NextResponse.json({ error: '姓名過長' }, { status: 400 })
    if (phone && String(phone).length > 30) return NextResponse.json({ error: '電話格式不正確' }, { status: 400 })
    if (service && String(service).length > 50) return NextResponse.json({ error: '服務欄位過長' }, { status: 400 })
    if (interest && String(interest).length > 100) return NextResponse.json({ error: '意向欄位過長' }, { status: 400 })
    if (message && String(message).length > 500) return NextResponse.json({ error: '備註過長' }, { status: 400 })

    // B2B2C 轉介溯源：機構代碼必填 + 有效性校驗（匹配後台 isActive 且有 code 的機構）
    const referralOrgS = String(referralOrg || '').trim()   // 機構代碼
    const referralNameS = String(referralName || '').trim()  // 推薦人姓名（選填）
    if (!referralOrgS) return NextResponse.json({ error: '請填寫機構代碼' }, { status: 400 })
    if (referralOrgS.length > 30) return NextResponse.json({ error: '機構代碼過長' }, { status: 400 })
    if (referralNameS.length > 50) return NextResponse.json({ error: '推薦人姓名過長' }, { status: 400 })
    const partner = await prisma.referralPartner.findUnique({ where: { code: referralOrgS } })
    if (!partner || !partner.isActive) return NextResponse.json({ error: '機構代碼無效，請核對後重新填寫' }, { status: 400 })

    // 限流：同 IP 哈希 1 小時內最多 N 次（匿名，不存明文 IP）
    const ipHash = hashIp(getClientIp(req))
    const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MS)
    const recent = await prisma.aestheticAppointment.count({
      where: { ipHash, createdAt: { gte: windowStart } },
    })
    if (recent >= RATE_LIMIT_MAX) {
      return NextResponse.json({ error: '提交過於頻繁，請稍後再試' }, { status: 429 })
    }

    const appt = await prisma.aestheticAppointment.create({
      data: {
        name: nameS,
        phone: phone ? String(phone).trim() : null,
        service: service || null,
        interest: interest || null,
        message: message || null,
        referralOrg: referralOrgS,
        referralName: referralNameS || null,
        ipHash,
      },
    })
    return NextResponse.json(appt, { status: 201 })
  } catch (err) {
    console.error('[POST /api/aesthetics/appointments] Error:', err)
    return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
  }
}

// PATCH — 後台更新預約跟進狀態（pending / contacted / closed）
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, status } = body || {}
    if (!id || !status) {
      return NextResponse.json({ error: '缺少 id 或 status' }, { status: 400 })
    }
    const appt = await prisma.aestheticAppointment.update({
      where: { id: Number(id) },
      data: { status },
    })
    return NextResponse.json(appt)
  } catch (err) {
    console.error('[PATCH /api/aesthetics/appointments] Error:', err)
    return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
  }
}
