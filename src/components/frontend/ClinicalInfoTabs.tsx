'use client'

import { useState } from 'react'
import { BlackBoxBar, SpecWarningBar } from '@/components/frontend/DrugTrustBadges'

export type ClinicalInfo = {
  identity: string | null
  formulation: string | null
  indication: string | null
  usage: string | null
  adverse: string | null
  interaction: string | null
  blackBox: string | null
  specWarning: string | null
  storageTemp: string | null
  techSelling: string | null
}

const tabs = [
  { key: 'identity', label: '① 身份与注册资质', icon: '🛡️' },
  { key: 'formulation', label: '② 剂型工艺与优势', icon: '⚙️' },
  { key: 'indication', label: '③ 权威适应症', icon: '📋' },
  { key: 'usage', label: '④ 规范用法科普', icon: '💊' },
  { key: 'adverse', label: '⑤ 不良反应复查', icon: '⚠️' },
  { key: 'interaction', label: '⑥ 联用与储存', icon: '🔗' },
]

// 六大标准化医学信息选项卡（对齐设计方案 §4.2 模块 C）
export default function ClinicalInfoTabs({ info }: { info: ClinicalInfo }) {
  const [active, setActive] = useState('identity')
  const activeContent: Record<string, string | null> = {
    identity: info.identity,
    formulation: info.formulation || info.techSelling,
    indication: info.indication,
    usage: info.usage,
    adverse: info.adverse,
    interaction: info.interaction ? `${info.interaction}${info.storageTemp ? `\n储存：${info.storageTemp}` : ''}` : info.storageTemp ? `储存：${info.storageTemp}` : null,
  }

  const content = activeContent[active]

  return (
    <div>
      {/* 横向 Tab 栏 */}
      <div className="flex overflow-x-auto gap-2 mb-6 pb-2 border-b border-gray-100">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setActive(t.key)}
            className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              active === t.key ? 'bg-clinical-navy text-white' : 'bg-white text-gray-600 hover:bg-[#F6F8FA] border border-gray-100'
            }`}
          >
            <span className="mr-1">{t.icon}</span>
            {t.label.replace(/^[①②③④⑤⑥]\s*/, '')}
          </button>
        ))}
      </div>

      {/* 高危警示（跨 tab 常驻） */}
      {(active === 'adverse' || active === 'usage') && info.blackBox && (
        <BlackBoxBar warning={info.blackBox} className="mb-4" />
      )}
      {(active === 'usage' || active === 'formulation') && info.specWarning && (
        <SpecWarningBar warning={info.specWarning} className="mb-4" />
      )}

      {/* 内容 */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        {content ? (
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{content}</p>
        ) : (
          <p className="text-sm text-gray-400">该药品暂未录入此模块信息。</p>
        )}
      </div>
    </div>
  )
}
