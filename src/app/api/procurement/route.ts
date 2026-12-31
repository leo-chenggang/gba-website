import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getClientIp, hashIp } from '@/lib/spam-guard'

// 合作方採購詢價 —— B2B 閉環（內地合作方選購醫美產品/保健品/權益包 → 落庫 → 後台報價）
// 生產級防護：蜜罐防 bot + 服務端校驗 + 每 IP 每小時限流

const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000

// GET — 後台查詢全部採購詢價
export async function GET() {
  const list = await prisma.procurementInquiry.findMany({
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(list)
}

// POST — 前台提交合作方採購詢價（閉環落庫 + 防護）
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { companyName, contactName, phone, email, wechat, category, items, quantity, message, referralOrg, referralName, website } = body || {}

    // 蜜罐：隱藏欄位，機器人填寫 → 靜默吞掉
    if (website && String(website).trim().length > 0) {
      return NextResponse.json({ ok: true })
    }

    // 服務端校驗
    const companyS = String(companyName || '').trim()
    const contactS = String(contactName || '').trim()
    if (!companyS) return NextResponse.json({ error: '請填寫公司名稱' }, { status: 400 })
    if (!contactS) return NextResponse.json({ error: '請填寫聯絡人' }, { status: 400 })
    if (companyS.length > 100) return NextResponse.json({ error: '公司名稱過長' }, { status: 400 })
    if (contactS.length > 50) return NextResponse.json({ error: '聯絡人過長' }, { status: 400 })
    if (phone && String(phone).length > 30) return NextResponse.json({ error: '電話格式不正確' }, { status: 400 })
    if (email && String(email).length > 100) return NextResponse.json({ error: '郵箱格式不正確' }, { status: 400 })
    if (wechat && String(wechat).length > 50) return NextResponse.json({ error: '微信欄位過長' }, { status: 400 })
    if (items && String(items).length > 1000) return NextResponse.json({ error: '採購明細過長' }, { status: 400 })
    if (message && String(message).length > 500) return NextResponse.json({ error: '備註過長' }, { status: 400 })
    if (!items || !String(items).trim()) return NextResponse.json({ error: '請選擇採購項目' }, { status: 400 })

    // B2B2C 轉介溯源：機構代碼必填 + 有效性校驗（匹配後台 isActive 且有 code 的機構）
    const referralOrgS = String(referralOrg || '').trim()   // 機構代碼
    const referralNameS = String(referralName || '').trim()  // 推薦人姓名（選填）
    if (!referralOrgS) return NextResponse.json({ error: '請填寫機構代碼' }, { status: 400 })
    if (referralOrgS.length > 30) return NextResponse.json({ error: '機構代碼過長' }, { status: 400 })
    if (referralNameS.length > 50) return NextResponse.json({ error: '推薦人姓名過長' }, { status: 400 })
    const partner = await prisma.referralPartner.findUnique({ where: { code: referralOrgS } })
    if (!partner || !partner.isActive) return NextResponse.json({ error: '機構代碼無效，請核對後重新填寫' }, { status: 400 })

    // 限流：同 IP 哈希 1 小時內最多 N 次
    const ipHash = hashIp(getClientIp(req))
    const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MS)
    const recent = await prisma.procurementInquiry.count({
      where: { ipHash, createdAt: { gte: windowStart } },
    })
    if (recent >= RATE_LIMIT_MAX) {
      return NextResponse.json({ error: '提交過於頻繁，請稍後再試' }, { status: 429 })
    }

    const row = await prisma.procurementInquiry.create({
      data: {
        companyName: companyS,
        contactName: contactS,
        phone: phone ? String(phone).trim() : null,
        email: email ? String(email).trim() : null,
        wechat: wechat ? String(wechat).trim() : null,
        category: category || 'mixed',
        items: String(items).trim(),
        quantity: quantity || null,
        message: message || null,
        referralOrg: referralOrgS,
        referralName: referralNameS || null,
        ipHash,
      },
    })
    return NextResponse.json(row, { status: 201 })
  } catch (err) {
    console.error('[POST /api/procurement] Error:', err)
    return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
  }
}

// PATCH — 後台更新詢價跟進狀態（pending / quoted / closed）
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, status } = body || {}
    if (!id || !status) {
      return NextResponse.json({ error: '缺少 id 或 status' }, { status: 400 })
    }
    const row = await prisma.procurementInquiry.update({
      where: { id: Number(id) },
      data: { status },
    })
    return NextResponse.json(row)
  } catch (err) {
    console.error('[PATCH /api/procurement] Error:', err)
    return NextResponse.json({ error: '服务器内部错误，请稍后重试' }, { status: 500 })
  }
}
