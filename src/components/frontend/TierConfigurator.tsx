'use client'

import { useMemo, useState } from 'react'
import SafetyCheckDrawer from './SafetyCheckDrawer'

export type ConfigSku = {
  id: number
  code: string
  dosage: string | null
  period: string
  tier: string
  drugCount: string | null
  supplement: string | null
  otc: string | null
  hasEr1: boolean
  price: number
}

const tierLabel: Record<string, string> = {
  '基础': '基础包',
  '基础+': '基础+包',
  '科技': '科技包',
  '科技+': '科技+包',
  '升级': '升级包',
  '升级+': '升级+包',
  '升级科技+': '升级科技+包',
}

const tierDesc: Record<string, string> = {
  '基础': '核心慢病药 + 随访管理',
  '基础+': '核心慢病药 + 港版 OTC',
  '科技': '核心慢病药 + 乐普 ER1 心口贴',
  '科技+': '核心慢病药 + ER1 + 港版 OTC',
  '升级': '核心慢病药（12 个月年包）+ 全年处方随访',
  '升级+': '年包 + 膳食补充剂',
  '升级科技+': '年包 + 膳食补充剂 + ER1 + OTC',
}

const periodLabel: Record<string, string> = {
  '2月': '2 个月体验',
  '3月': '3 个月体验',
  '12月': '12 个月年包（含全年处方及随访）',
}

// 三阶配置器：第一阶选规格 → 第二阶选周期 → 第三阶选权益层级
export default function TierConfigurator({ skus, slug, onDosageChange }: { skus: ConfigSku[]; slug: string; onDosageChange?: (dosage: string) => void }) {
  // 规格选项（去重）
  const dosageOptions = useMemo(() => Array.from(new Set(skus.map((s) => s.dosage || ''))).filter(Boolean), [skus])

  const [dosage, setDosage] = useState<string>(dosageOptions[0] || '')
  const [period, setPeriod] = useState<string>('')
  const [tier, setTier] = useState<string>('')
  const [showSafety, setShowSafety] = useState(false)

  // 周期选项（基于选中规格）
  const periodOptions = useMemo(() => {
    const filtered = skus.filter((s) => (s.dosage || '') === dosage)
    return Array.from(new Set(filtered.map((s) => s.period)))
  }, [skus, dosage])

  // 有效周期（未选择时用第一个）
  const effectivePeriod = period || periodOptions[0] || ''

  // 层级选项（基于选中规格+有效周期）
  const tierOptions = useMemo(() => {
    const filtered = skus.filter((s) => (s.dosage || '') === dosage && s.period === effectivePeriod)
    // 按层级固定顺序
    const order = ['基础', '基础+', '科技', '科技+', '升级', '升级+', '升级科技+']
    return order.filter((t) => filtered.some((s) => s.tier === t))
  }, [skus, dosage, effectivePeriod])

  // 有效层级（未选择时用第一个）
  const effectiveTier = tier || tierOptions[0] || ''

  const pickDosage = (d: string) => {
    setDosage(d)
    onDosageChange?.(d)
    const nextPeriod = Array.from(new Set(skus.filter((s) => (s.dosage || '') === d).map((s) => s.period)))[0] || ''
    setPeriod(nextPeriod)
    const nextTier = ['基础', '基础+', '科技', '科技+', '升级', '升级+', '升级科技+'].find((t) =>
      skus.some((s) => (s.dosage || '') === d && s.period === nextPeriod && s.tier === t)
    ) || ''
    setTier(nextTier)
  }

  const pickPeriod = (p: string) => {
    setPeriod(p)
    const nextTier = ['基础', '基础+', '科技', '科技+', '升级', '升级+', '升级科技+'].find((t) =>
      skus.some((s) => (s.dosage || '') === dosage && s.period === p && s.tier === t)
    ) || ''
    setTier(nextTier)
  }

  const pickTier = (t: string) => setTier(t)

  const sel = skus.find((s) => (s.dosage || '') === dosage && s.period === effectivePeriod && s.tier === effectiveTier)

  return (
    <div className="space-y-6">
      {/* 第一阶：规格 */}
      {dosageOptions.length > 1 && (
        <div>
          <p className="text-xs font-bold text-clinical-navy uppercase tracking-wide mb-2">第一步 · 选择剂量规格</p>
          <div className="flex flex-wrap gap-2">
            {dosageOptions.map((d) => (
              <button
                key={d}
                onClick={() => pickDosage(d)}
                className={`px-4 py-2 rounded-lg border text-sm font-semibold tabular-nums transition-colors ${
                  dosage === d ? 'bg-clinical-navy text-white border-clinical-navy' : 'border-gray-200 text-gray-600 hover:border-clinical-teal'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 第二阶：周期 */}
      <div>
        <p className="text-xs font-bold text-clinical-navy uppercase tracking-wide mb-2">第二步 · 选择服务周期</p>
        <div className="flex flex-wrap gap-2">
          {periodOptions.map((p) => (
            <button
              key={p}
              onClick={() => pickPeriod(p)}
              className={`px-4 py-2 rounded-lg border text-sm font-semibold transition-colors text-left ${
                effectivePeriod === p ? 'bg-clinical-navy text-white border-clinical-navy' : 'border-gray-200 text-gray-600 hover:border-clinical-teal'
              }`}
            >
              {periodLabel[p] || p}
            </button>
          ))}
        </div>
      </div>

      {/* 第三阶：层级 */}
      <div>
        <p className="text-xs font-bold text-clinical-navy uppercase tracking-wide mb-2">第三步 · 选择权益层级</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {tierOptions.map((t) => {
            const s = skus.find((x) => (x.dosage || '') === dosage && x.period === effectivePeriod && x.tier === t)
            return (
              <button
                key={t}
                onClick={() => pickTier(t)}
                className={`text-left p-4 rounded-xl border transition-colors ${
                  effectiveTier === t ? 'border-clinical-teal bg-clinical-teal/5 ring-2 ring-clinical-teal/20' : 'border-gray-200 hover:border-clinical-teal'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-bold text-clinical-navy">{tierLabel[t]}</span>
                  {s?.hasEr1 && <span className="text-[10px] bg-clinical-teal/10 text-clinical-teal font-bold px-1.5 py-0.5 rounded">含心口贴</span>}
                </div>
                <p className="text-xs text-gray-500 mb-1.5">{tierDesc[t]}</p>
                {s && <p className="text-sm font-extrabold text-clinical-teal tabular-nums">RMB {s.price.toLocaleString()}</p>}
              </button>
            )
          })}
        </div>
      </div>

      {/* 实时报价汇总 */}
      {sel && (
        <div className="bg-[#F6F8FA] rounded-xl p-5 border border-gray-100">
          <p className="text-xs font-bold text-clinical-navy uppercase tracking-wide mb-3">已选权益包清单</p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">核心药品</span>
              <span className="text-gray-800 font-medium text-right">{sel.drugCount}</span>
            </div>
            {sel.supplement && (
              <div className="flex justify-between">
                <span className="text-gray-500">膳食补充剂</span>
                <span className="text-gray-800 font-medium text-right">{sel.supplement}</span>
              </div>
            )}
            {sel.otc && (
              <div className="flex justify-between">
                <span className="text-gray-500">港版 OTC</span>
                <span className="text-gray-800 font-medium text-right">{sel.otc}</span>
              </div>
            )}
            {sel.hasEr1 && (
              <div className="flex justify-between">
                <span className="text-gray-500">乐普 ER1 心口贴</span>
                <span className="text-gray-800 font-medium">24h 动态心电 × 1</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-500">随访服务</span>
              <span className="text-gray-800 font-medium">{sel.period === '12月' ? '全年处方 + 季度随访' : '周期随访管理'}</span>
            </div>
            <div className="border-t border-gray-200 pt-3 flex items-baseline justify-between">
              <span className="text-gray-700 font-semibold">套装售价</span>
              <span className="text-2xl font-extrabold text-clinical-navy tabular-nums">RMB {sel.price.toLocaleString()}</span>
            </div>
            <button
              onClick={() => setShowSafety(true)}
              className="mt-4 w-full px-6 py-3 bg-clinical-teal text-white font-semibold rounded-xl hover:bg-[#0b6362] transition-colors"
            >
              预约香港处方申领
            </button>
            <p className="text-[11px] text-gray-400 text-center mt-2">申领前需完成 30 秒智能用药安全自测</p>
          </div>
        </div>
      )}

      {/* 安全自测抽屉 */}
      {showSafety && sel && (
        <SafetyCheckDrawer
          slug={slug}
          tier={sel.tier}
          supplement={sel.supplement}
          onClose={() => setShowSafety(false)}
          onPass={() => { setShowSafety(false); window.location.href = '/contact' }}
        />
      )}
    </div>
  )
}
