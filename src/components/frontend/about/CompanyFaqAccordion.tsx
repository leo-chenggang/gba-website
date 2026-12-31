'use client'

import { useState } from 'react'

export type FaqItem = { question: string; answer: string }

const DEFAULT_FAQ: FaqItem[] = [
  { question: '需要去香港吗？', answer: '不用。问诊、付款、收药全部在手机上完成，无需赴港。' },
  { question: '一定要开药吗？', answer: '不一定。医生根据病情评估，无需用药时仅出具医疗建议，不做强制购药。' },
  { question: '药是正品吗？', answer: '由香港持牌药房凭方配药，原包装交寄，一盒一码可扫码溯源验证正品与处方关联。' },
  { question: '需要本人复诊吗？', answer: '是的。按内地规定只做复诊、不做首诊，需上传既病史/旧处方并完成实名核验。' },
  { question: '药品怎么送到？', answer: '京东物流跨境派送，行邮完税放行，5–7 天本人凭身份核验收货。' },
  { question: '中途可以换药吗？', answer: '可以。需经医生复诊重新评估后开具新处方，由香港注册药剂师重新审核。' },
]

export default function CompanyFaqAccordion({ faq }: { faq?: FaqItem[] | null }) {
  const list = faq && faq.length > 0 ? faq : DEFAULT_FAQ
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section id="faq" className="py-20 bg-[#F4F9F8] scroll-mt-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-sm font-bold tracking-[2px] text-clinical-teal-bright uppercase">常见问题</p>
          <h2 className="text-2xl md:text-3xl font-extrabold text-brand-navy-deep mt-2">高频问答</h2>
        </div>
        <div className="space-y-3">
          {list.map((item, i) => {
            const isOpen = open === i
            return (
              <div key={i} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left hover:bg-[#F4F9F8] transition-colors"
                >
                  <span className="font-semibold text-brand-navy-deep">{item.question}</span>
                  <span className={`shrink-0 text-clinical-teal-bright font-bold text-xl transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`}>
                    +
                  </span>
                </button>
                <div className={`grid transition-all duration-300 ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                  <div className="overflow-hidden">
                    <p className="px-6 pb-5 text-sm text-gray-600 leading-relaxed">{item.answer}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
