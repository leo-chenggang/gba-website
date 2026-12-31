'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import LangSwitcher from '@/components/frontend/LangSwitcher'

// H5 嵌入式兑换通道（对齐设计方案 P2）
// 机构客户输入兑换码核销权益包，复用安全自测 + 核销流程

type RedeemSku = {
  id: number
  code: string
  period: string
  tier: string
  price: number
  drugFamily: { hkBrandName: string; genericName: string }
}

const tierLabel: Record<string, string> = {
  '基础': '基础包', '基础+': '基础+包', '科技': '科技包', '科技+': '科技+包',
  '升级': '升级包', '升级+': '升级+包', '升级科技+': '升级科技+包',
}

export default function RedeemPage() {
  const [code, setCode] = useState('')
  const [skus, setSkus] = useState<RedeemSku[]>([])
  const [result, setResult] = useState<{ ok: boolean; msg: string; sku?: RedeemSku; safety?: string } | null>(null)
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    fetch('/api/rights-skus').then((r) => r.json()).then((d) => setSkus(d)).catch(() => setSkus([]))
  }, [])

  const redeem = () => {
    const c = code.trim()
    setChecking(true)
    setTimeout(() => {
      if (!/^GBALS-2026-[A-Z0-9]{4}$/i.test(c)) {
        setResult({ ok: false, msg: '兑换码格式无效。请核对机构发放的兑换码（格式：GBALS-2026-XXXX）。' })
      } else if (skus.length === 0) {
        setResult({ ok: false, msg: '权益包数据加载中，请稍后重试。' })
      } else {
        // 演示核销：按兑换码 hash 匹配一个权益包
        let h = 0
        for (const ch of c) h = (h * 31 + ch.charCodeAt(0)) >>> 0
        const sku = skus[h % skus.length]
        setResult({
          ok: true,
          msg: '兑换成功',
          sku,
          safety: '请在申领前完成 30 秒智能用药安全自测（详见所选权益包详情页）。',
        })
      }
      setChecking(false)
    }, 600)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-clinical-navy via-[#123a66] to-clinical-teal flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="flex justify-end mb-3">
          <LangSwitcher />
        </div>
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* 头 */}
          <div className="bg-gradient-to-r from-clinical-navy to-clinical-teal text-white px-6 py-6">
            <p className="text-xs font-bold tracking-[3px] text-[#7fd1cf] uppercase">REDEMPTION PORTAL</p>
            <h1 className="text-2xl font-extrabold mt-1">权益包兑换通道</h1>
            <p className="text-sm text-[#cfe0f2] mt-2">输入机构发放的兑换码，核销您的香港慢病权益包。</p>
          </div>

          {/* 兑换表单 */}
          <div className="px-6 py-6">
            <label className="block text-xs font-medium text-gray-600 mb-2">兑换码</label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="GBALS-2026-XXXX"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-clinical-teal"
            />
            <button
              onClick={redeem}
              disabled={checking || !code.trim()}
              className="mt-4 w-full px-6 py-3 bg-clinical-teal text-white font-semibold rounded-xl hover:bg-[#0b6362] transition-colors disabled:opacity-60"
            >
              {checking ? '核销中...' : '核销兑换码'}
            </button>
          </div>

          {/* 结果 */}
          {result && (
            <div className="px-6 pb-6">
              {result.ok && result.sku ? (
                <div className="bg-[#F6F8FA] border border-gray-100 rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">✅</span>
                    <p className="text-lg font-bold text-clinical-navy">兑换成功</p>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">权益包</span>
                      <span className="font-semibold text-clinical-navy">{result.sku.drugFamily.hkBrandName} · {tierLabel[result.sku.tier]}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">核心药品</span>
                      <span className="text-gray-700">{result.sku.drugFamily.genericName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">周期</span>
                      <span className="text-gray-700">{result.sku.period}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">零售指导价</span>
                      <span className="font-bold text-clinical-teal">RMB {result.sku.price.toLocaleString()}</span>
                    </div>
                  </div>
                  <p className="text-xs text-status-warn mt-3">⚠ {result.safety}</p>
                </div>
              ) : (
                <div className="bg-[#FDECEA] border border-status-danger/20 rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xl">❌</span>
                    <p className="text-sm font-bold text-status-danger">核销失败</p>
                  </div>
                  <p className="text-xs text-status-danger leading-relaxed">{result.msg}</p>
                </div>
              )}
            </div>
          )}

          {/* 脚 */}
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
            <Link href="/rights/b2b/api" className="text-xs text-status-info hover:underline">对接文档中心</Link>
            <Link href="/rights" className="text-xs text-gray-400 hover:text-gray-600">返回权益包频道</Link>
          </div>
        </div>
        <p className="text-center text-xs text-white/50 mt-4">演示兑换通道 · 正式核销以机构发放兑换码与商务合同为准</p>
      </div>
    </div>
  )
}
