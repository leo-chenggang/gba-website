import Link from 'next/link'
import LangSwitcher from '@/components/frontend/LangSwitcher'

export const metadata = { title: 'API 对接文档中心 · 港壹医' }

// B 端对接方式（对齐设计方案 P2：H5 嵌入式兑换通道 + API 对接文档中心）
const methods = [
  {
    icon: '🎟️',
    title: '官网专属兑换码',
    en: 'REDEMPTION CODE',
    desc: '机构批量采购后生成专属兑换码，客户在官网输入兑换码即可核销权益包。适合小型机构快速上线。',
    steps: ['机构下单采购权益包', '生成专属兑换码批次', '客户在官网「兑换通道」核销', '系统记录核销与续方跟进'],
  },
  {
    icon: '📱',
    title: 'H5 嵌入式兑换通道',
    en: 'H5 EMBED',
    desc: '提供轻量 H5 兑换页，可嵌入机构自有 App / 公众号 / 官网，保持品牌一致性的同时复用完整安全自测与核销流程。',
    steps: ['提供 H5 兑换页 URL 或 SDK', '机构嵌入自有渠道', '客户完成安全自测 + 兑换', '核销数据实时回传机构'],
  },
  {
    icon: '🔌',
    title: 'API 系统级对接',
    en: 'REST API',
    desc: '面向大型保险 / 银行 / 健康平台，提供 RESTful API 实现权益包查询、兑换码核销、订单回传的全链路系统集成。',
    steps: ['申请 API 凭证（AppId / AppSecret）', '联调测试环境', '生产环境上线', '订单与核销数据双向回传'],
  },
]

// API 接口文档（示例，实际以正式签约为准）
const apiDocs = [
  {
    method: 'POST',
    path: '/api/v1/redeem',
    name: '兑换码核销',
    desc: '机构客户输入兑换码，核销对应权益包，返回核销结果与客户安全自测状态。',
    params: [
      { key: 'code', type: 'string', req: '必填', desc: '兑换码（如 GBALS-2026-XXXX）' },
      { key: 'id_card_sha', type: 'string', req: '必填', desc: '客户实名标识（脱敏哈希）' },
      { key: 'safety_pass', type: 'boolean', req: '可选', desc: '是否已通过 5 项安全自测' },
    ],
    resp: '{ "ok": true, "right_package": { "sku": "RIV-10-3M-BASIC", "name": "利伐沙班 · 基础包" }, "redeemed_at": "2026-12-28T10:00:00+08:00" }',
  },
  {
    method: 'GET',
    path: '/api/v1/rights/:code',
    name: '权益包查询',
    desc: '按兑换码查询权益包状态（未核销 / 已核销 / 已过期）。',
    params: [
      { key: 'code', type: 'string', req: '路径参数', desc: '兑换码' },
    ],
    resp: '{ "ok": true, "status": "active", "right_package": { "name": "瑞舒伐他汀 · 升级包" } }',
  },
  {
    method: 'GET',
    path: '/api/v1/skus',
    name: 'SKU 清单查询',
    desc: '拉取 57 款权益包 SKU 全量清单（含香港注册号、原研/仿制、零售价）。',
    params: [
      { key: 'disease', type: 'string', req: '可选', desc: '按病症筛选' },
      { key: 'period', type: 'string', req: '可选', desc: '按周期筛选' },
    ],
    resp: '{ "ok": true, "total": 57, "items": [ { "sku": "...", "name": "...", "reg_no": "HK-..." } ] }',
  },
]

export default function ApiDocsPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-clinical-navy via-[#123a66] to-clinical-teal text-white py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <Link href="/rights/b2b" className="text-sm text-[#a9c0d8] hover:text-white transition-colors">← 返回 B 端选品中心</Link>
            <LangSwitcher />
          </div>
          <p className="text-sm font-bold tracking-[3px] text-[#7fd1cf] uppercase mt-6">INTEGRATION HUB</p>
          <h1 className="text-4xl font-extrabold mt-2">API 对接文档中心</h1>
          <p className="text-lg text-[#cfe0f2] mt-4 max-w-3xl">
            面向保险、银行、企业 EAP 与健康平台，提供兑换码 / H5 嵌入 / RESTful API 三种对接方式，
            打通「官网展示 → 机构采购 → 终端核销 → 长期续方随访」全链路闭环。
          </p>
        </div>
      </section>

      {/* 三种对接方式 */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-sm font-bold tracking-[2px] text-clinical-teal uppercase">INTEGRATION METHODS</p>
            <h2 className="text-3xl font-bold text-clinical-navy mt-2">三种对接方式</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {methods.map((m) => (
              <div key={m.en} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
                <div className="text-3xl mb-3">{m.icon}</div>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-lg font-extrabold text-clinical-navy">{m.title}</h3>
                  <span className="text-[10px] text-clinical-teal font-bold tracking-wider">{m.en}</span>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed mb-4">{m.desc}</p>
                <ol className="space-y-1.5">
                  {m.steps.map((s, i) => (
                    <li key={i} className="text-xs text-gray-500 flex gap-2">
                      <span className="w-4 h-4 rounded-full bg-clinical-teal/10 text-clinical-teal text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                      {s}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* API 文档 */}
      <section className="py-16 bg-[#F6F8FA]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-sm font-bold tracking-[2px] text-clinical-teal uppercase">API REFERENCE</p>
            <h2 className="text-3xl font-bold text-clinical-navy mt-2">核心接口文档</h2>
            <p className="text-gray-500 mt-3">以下为示例接口，实际以正式商务签约与联调文档为准。</p>
          </div>
          <div className="space-y-5">
            {apiDocs.map((a) => (
              <div key={a.path} className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded ${a.method === 'POST' ? 'bg-clinical-teal text-white' : 'bg-status-info text-white'}`}>{a.method}</span>
                  <code className="text-sm font-mono text-clinical-navy font-semibold">{a.path}</code>
                  <span className="text-sm text-gray-500 ml-auto">{a.name}</span>
                </div>
                <div className="px-6 py-4">
                  <p className="text-sm text-gray-600 mb-4">{a.desc}</p>
                  <table className="w-full text-sm mb-4">
                    <thead>
                      <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                        <th className="py-2 pr-3">参数</th>
                        <th className="py-2 pr-3">类型</th>
                        <th className="py-2 pr-3">必填</th>
                        <th className="py-2">说明</th>
                      </tr>
                    </thead>
                    <tbody>
                      {a.params.map((p) => (
                        <tr key={p.key} className="border-b border-gray-50">
                          <td className="py-2 pr-3 font-mono text-xs text-clinical-teal">{p.key}</td>
                          <td className="py-2 pr-3 text-xs text-gray-500">{p.type}</td>
                          <td className="py-2 pr-3 text-xs text-gray-500">{p.req}</td>
                          <td className="py-2 text-xs text-gray-600">{p.desc}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="text-xs text-gray-400 mb-1">响应示例：</p>
                  <pre className="bg-clinical-navy text-[#cfe0f2] text-xs rounded-lg p-4 overflow-x-auto">{a.resp}</pre>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 bg-gradient-to-br from-clinical-navy to-clinical-teal text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold">申请 API 对接凭证</h2>
          <p className="text-[#cfe0f2] mt-3">提供机构类型、预估规模与对接方式，香港商务团队提供 AppId / AppSecret 与联调支持。</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="inline-block px-8 py-3 bg-white text-clinical-navy font-bold rounded-xl hover:bg-[#F6F8FA] transition-colors">预约 API 对接</Link>
            <Link href="/rights/redeem" className="inline-block px-8 py-3 border border-white/40 text-white font-semibold rounded-xl hover:bg-white/10 transition-colors">体验兑换通道 →</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
