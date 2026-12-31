import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { withRouteHandler } from '@/lib/api-handler'

export const dynamic = 'force-dynamic'

// GET 访客统计（P1 修复：加 admin 鉴权，防止 PV/UV/国家/城市统计暴露）
// 注：Sprint 1 将全量内存聚合改为 DB SQL 聚合（$queryRaw groupBy）
export const GET = withRouteHandler({
  auth: { mode: 'admin', roles: ['SUPER_ADMIN', 'ADMIN', 'AUDITOR'] },
  handler: async ({ req }) => {
    const { searchParams } = new URL(req.url)
    const days = parseInt(searchParams.get('days') || '7')
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)

    // 排除机器人（对齐 Plausible bot filtering）
    const logs = await prisma.visitorLog.findMany({
      where: { isBot: false, createdAt: { gte: since } },
      select: { ipHash: true, page: true, country: true, city: true, createdAt: true },
    })

    const todayLogs = logs.filter((l) => l.createdAt >= todayStart)

    const totalPv = logs.length
    const totalUv = new Set(logs.map((l) => l.ipHash)).size
    const todayPv = todayLogs.length
    const todayUv = new Set(todayLogs.map((l) => l.ipHash)).size

    const trendMap = new Map<string, number>()
    for (const l of logs) {
      const day = l.createdAt.toISOString().slice(0, 10)
      trendMap.set(day, (trendMap.get(day) || 0) + 1)
    }
    const trend = Array.from(trendMap.entries())
      .map(([date, pv]) => ({ date, pv }))
      .sort((a, b) => a.date.localeCompare(b.date))

    const pageMap = new Map<string, number>()
    for (const l of logs) pageMap.set(l.page, (pageMap.get(l.page) || 0) + 1)
    const topPages = Array.from(pageMap.entries())
      .map(([page, pv]) => ({ page, pv }))
      .sort((a, b) => b.pv - a.pv)
      .slice(0, 10)

    const countryMap = new Map<string, number>()
    for (const l of logs) {
      const c = l.country || '未知'
      countryMap.set(c, (countryMap.get(c) || 0) + 1)
    }
    const countries = Array.from(countryMap.entries())
      .map(([name, pv]) => ({ name, pv }))
      .sort((a, b) => b.pv - a.pv)
      .slice(0, 15)

    const cityMap = new Map<string, number>()
    for (const l of logs) {
      const c = l.city ? `${l.country || ''} ${l.city}` : '未知'
      cityMap.set(c, (cityMap.get(c) || 0) + 1)
    }
    const cities = Array.from(cityMap.entries())
      .map(([name, pv]) => ({ name, pv }))
      .sort((a, b) => b.pv - a.pv)
      .slice(0, 15)

    const recent = await prisma.visitorLog.findMany({
      where: { isBot: false },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: { page: true, ipHash: true, createdAt: true },
    })

    return NextResponse.json({
      totalPv, totalUv, todayPv, todayUv, trend, topPages, countries, cities,
      recent: recent.map((r) => ({ page: r.page, ip: r.ipHash?.slice(0, 8) + '…', time: r.createdAt.toISOString() })),
    })
  },
})
