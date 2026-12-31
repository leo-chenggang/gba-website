import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getClientIp, hashIp } from '@/lib/spam-guard'

// 權益包服務意向登記 —— C 端患者登記意向溯源（非交易、非診療入口）
// 生產級防護：蜜罐防 bot + 機構代碼校驗 + 每 IP 每小時限流
// 逆向方法論：對齊功能設計 md《權益包服務意向登記表》四組字段（聯繫/意向/健康/授權）+ 機構代碼

const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000

// GET — 後台查詢全部意向登記
export async function GET() {
  const list = await prisma.rightPackageInquiry.findMany({
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(list)
}

// POST — 前台提交意向登記（閉環落庫 + 防護）
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, phone, city, serviceInterest, period, familyHelp, healthConcern, hasRecords, consentPrivacy, consentContact, consentAck, referralOrg, referralName, website } = body || {}

    // 蜜罐：隱藏欄位，機器人填寫 → 靜默吞掉
    if (website && String(website).trim().length > 0) {
      return NextResponse.json({ ok: true })
    }

    // 服務端長度校驗
    const nameS = String(name || '').trim()
    if (!nameS) return NextResponse.json({ error: '請填寫姓名' }, { status: 400 })
    if (nameS.length > 50) return NextResponse.json({ error: '姓名過長' }, { status: 400 })
    if (phone && String(phone).length > 30) return NextResponse.json({ error: '電話格式不正確' }, { status: 400 })
    if (city && String(city).length > 50) return NextResponse.json({ error: '城市欄位過長' }, { status: 400 })
    if (serviceInterest && String(serviceInterest).length > 100) return NextResponse.json({ error: '服務方向過長' }, { status: 400 })
    if (period && String(period).length > 20) return NextResponse.json({ error: '週期欄位過長' }, { status: 400 })
    if (healthConcern && String(healthConcern).length > 200) return NextResponse.json({ error: '健康問題過長' }, { status: 400 })

    // 授權確認（三項必勾，禁止默認勾選）
    if (!consentPrivacy || !consentContact || !consentAck) {
      return NextResponse.json({ error: '請勾選全部授權確認項' }, { status: 400 })
    }

    // 機構代碼必填 + 有效性校驗（匹配後台 isActive 且有 code 的機構）
    const referralOrgS = String(referralOrg || '').trim()
    const referralNameS = String(referralName || '').trim()
    if (!referralOrgS) return NextResponse.json({ error: '請填寫機構代碼' }, { status: 400 })
    if (referralOrgS.length > 30) return NextResponse.json({ error: '機構代碼過長' }, { status: 400 })
    if (referralNameS.length > 50) return NextResponse.json({ error: '推薦人姓名過長' }, { status: 400 })
    const partner = await prisma.referralPartner.findUnique({ where: { code: referralOrgS } })
    if (!partner || !partner.isActive) return NextResponse.json({ error: '機構代碼無效，請核對後重新填寫' }, { status: 400 })

    // 限流：同 IP 哈希 1 小時內最多 N 次
    const ipHash = hashIp(getClientIp(req))
    const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MS)
    const recent = await prisma.rightPackageInquiry.count({
      where: { ipHash, createdAt: { gte: windowStart } },
    })
    if (recent >= RATE_LIMIT_MAX) {
      return NextResponse.json({ error: '提交過於頻繁，請稍後再試' }, { status: 429 })
    }

    const row = await prisma.rightPackageInquiry.create({
      data: {
        name: nameS,
        phone: phone ? String(phone).trim() : null,
        city: city ? String(city).trim() : null,
        serviceInterest: serviceInterest ? String(serviceInterest).trim() : null,
        period: period ? String(period).trim() : null,
        familyHelp: !!familyHelp,
        healthConcern: healthConcern ? String(healthConcern).trim() : null,
        hasRecords: hasRecords === undefined ? null : !!hasRecords,
        consentPrivacy: !!consentPrivacy,
        consentContact: !!consentContact,
        consentAck: !!consentAck,
        referralOrg: referralOrgS,
        referralName: referralNameS || null,
        ipHash,
      },
    })
    return NextResponse.json(row, { status: 201 })
  } catch (err) {
    console.error('[POST /api/rights/inquiries] Error:', err)
    return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
  }
}

// PATCH — 後台更新跟進狀態（pending / contacted / referred / closed）
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, status } = body || {}
    if (!id || !status) {
      return NextResponse.json({ error: '缺少 id 或 status' }, { status: 400 })
    }
    const row = await prisma.rightPackageInquiry.update({
      where: { id: Number(id) },
      data: { status },
    })
    return NextResponse.json(row)
  } catch (err) {
    console.error('[PATCH /api/rights/inquiries] Error:', err)
    return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
  }
}
