'use client'

import { useEffect, useState } from 'react'
import ImageUploader from '@/components/ui/ImageUploader'

interface Credential {
  id: string
  name: string
  imageUrl: string
}

export default function AboutManagePage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [aboutIntro, setAboutIntro] = useState('')
  const [aboutMilestones, setAboutMilestones] = useState('')
  const [aboutCredentials, setAboutCredentials] = useState('')
  const [aboutCSR, setAboutCSR] = useState('')
  const [credentials, setCredentials] = useState<Credential[]>([])
  // 港壹医平台介绍（PDF2）
  const [aboutCoreValues, setAboutCoreValues] = useState('')
  const [aboutFounderName, setAboutFounderName] = useState('')
  const [aboutFounderTitles, setAboutFounderTitles] = useState('')
  const [aboutFounderIntro, setAboutFounderIntro] = useState('')
  const [aboutComplianceLayers, setAboutComplianceLayers] = useState('')
  const [aboutFlow, setAboutFlow] = useState('')
  const [aboutCoop, setAboutCoop] = useState('')
  const [aboutPolicyPoints, setAboutPolicyPoints] = useState('')
  // 联盟（PDF1）
  const [aboutAllianceIntro, setAboutAllianceIntro] = useState('')
  const [aboutWorkingGroups, setAboutWorkingGroups] = useState('')
  const [aboutMemberCriteria, setAboutMemberCriteria] = useState('')
  // 公司简介 9 区块（2026-12 重构）
  const [aboutHeroTitle, setAboutHeroTitle] = useState('')
  const [aboutHeroSubtitle, setAboutHeroSubtitle] = useState('')
  const [aboutHeroMetrics, setAboutHeroMetrics] = useState('')
  const [aboutServiceScope, setAboutServiceScope] = useState('')
  const [aboutFaq, setAboutFaq] = useState('')
  const [aboutServices, setAboutServices] = useState('')

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d) {
          setAboutIntro(d.aboutIntro || '')
          setAboutMilestones(d.aboutMilestones || '')
          setAboutCSR(d.aboutCSR || '')
          setAboutCoreValues(d.aboutCoreValues || '')
          setAboutFounderName(d.aboutFounderName || '')
          setAboutFounderTitles(d.aboutFounderTitles || '')
          setAboutFounderIntro(d.aboutFounderIntro || '')
          setAboutComplianceLayers(d.aboutComplianceLayers || '')
          setAboutFlow(d.aboutFlow || '')
          setAboutCoop(d.aboutCoop || '')
          setAboutPolicyPoints(d.aboutPolicyPoints || '')
          setAboutAllianceIntro(d.aboutAllianceIntro || '')
          setAboutWorkingGroups(d.aboutWorkingGroups || '')
          setAboutMemberCriteria(d.aboutMemberCriteria || '')
          setAboutHeroTitle(d.aboutHeroTitle || '')
          setAboutHeroSubtitle(d.aboutHeroSubtitle || '')
          setAboutHeroMetrics(d.aboutHeroMetrics || '')
          setAboutServiceScope(d.aboutServiceScope || '')
          setAboutFaq(d.aboutFaq || '')
          setAboutServices(d.aboutServices || '')
          try {
            setCredentials(JSON.parse(d.aboutCredentials || '[]'))
          } catch {
            setCredentials([])
          }
        }
        setLoading(false)
      })
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          aboutIntro,
          aboutMilestones,
          aboutCredentials: JSON.stringify(credentials),
          aboutCSR,
          aboutCoreValues,
          aboutFounderName,
          aboutFounderTitles,
          aboutFounderIntro,
          aboutComplianceLayers,
          aboutFlow,
          aboutCoop,
          aboutPolicyPoints,
          aboutAllianceIntro,
          aboutWorkingGroups,
          aboutMemberCriteria,
          aboutHeroTitle,
          aboutHeroSubtitle,
          aboutHeroMetrics,
          aboutServiceScope,
          aboutFaq,
          aboutServices,
        }),
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        alert(errData.error || '保存失败，请重试')
      } else {
        alert('保存成功')
      }
    } catch (err) {
      alert('网络错误，请重试')
    } finally {
      setSaving(false)
    }
  }

  const addCred = () => {
    setCredentials([...credentials, { id: Date.now().toString(), name: '', imageUrl: '' }])
  }

  const updateCred = (id: string, field: 'name' | 'imageUrl', value: string) => {
    setCredentials(credentials.map((c) => (c.id === id ? { ...c, [field]: value } : c)))
  }

  const removeCred = (id: string) => {
    if (!confirm('删除该证书？')) return
    setCredentials(credentials.filter((c) => c.id !== id))
  }

  const field = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy resize-y'
  const jsonField = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy resize-y font-mono text-xs'

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">关于我们</h2>
        <p className="text-sm text-gray-500 mt-1">管理公司简介、发展历程、资质证书、平台介绍与联盟信息</p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">加载中...</div>
      ) : (
        <div className="space-y-6">
          {/* ===== 公司简介 ===== */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">公司简介</h3>
            <textarea value={aboutIntro} onChange={(e) => setAboutIntro(e.target.value)} placeholder="请输入公司简介内容..." rows={8} className={field} />
          </div>

          {/* ===== 公司简介 9 区块配置 ===== */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 space-y-4">
            <h3 className="text-sm font-semibold text-gray-700">公司简介 9 区块配置</h3>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Hero 主标题</label>
              <input value={aboutHeroTitle} onChange={(e) => setAboutHeroTitle(e.target.value)} placeholder="把香港医疗资源，合规接到内地" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Hero 副标语</label>
              <input value={aboutHeroSubtitle} onChange={(e) => setAboutHeroSubtitle(e.target.value)} placeholder="线上复诊 → 凭方购药 → 合规直邮 → 到港就医" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Hero 数据徽章（JSON）</label>
              <textarea value={aboutHeroMetrics} onChange={(e) => setAboutHeroMetrics(e.target.value)} placeholder='[{"label":"香港注册药物","value":"约200款"}]' rows={4} className={jsonField} />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">服务边界双栏（JSON，side=can/cannot）</label>
              <textarea value={aboutServiceScope} onChange={(e) => setAboutServiceScope(e.target.value)} placeholder='[{"side":"can","text":"常见病/慢性病复诊"},{"side":"cannot","text":"首诊与急危重症"}]' rows={4} className={jsonField} />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">高频问答 FAQ（JSON）</label>
              <textarea value={aboutFaq} onChange={(e) => setAboutFaq(e.target.value)} placeholder='[{"question":"需要去香港吗？","answer":"不用。"}]' rows={5} className={jsonField} />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">三大增值服务（JSON）</label>
              <textarea value={aboutServices} onChange={(e) => setAboutServices(e.target.value)} placeholder='[{"title":"跨境医疗专车","desc":"...","tag":"费用另计"}]' rows={5} className={jsonField} />
            </div>
          </div>

          {/* ===== 企业核心价值 ===== */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">企业核心价值
              <span className="text-xs text-gray-400 ml-2 font-normal">JSON 数组格式（元素结构见下方占位示例）</span>
            </h3>
            <textarea value={aboutCoreValues} onChange={(e) => setAboutCoreValues(e.target.value)} placeholder='[{"title":"核心定位：港壹医","desc":"全国首家港资互联网医院平台..."}]' rows={6} className={jsonField} />
          </div>

          {/* ===== 创办人 ===== */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-gray-700">企业创办人</h3>
            <input value={aboutFounderName} onChange={(e) => setAboutFounderName(e.target.value)} placeholder="姓名（如：劉信通醫生）" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
            <textarea value={aboutFounderTitles} onChange={(e) => setAboutFounderTitles(e.target.value)} placeholder="头衔（换行分隔）" rows={5} className={field} />
            <textarea value={aboutFounderIntro} onChange={(e) => setAboutFounderIntro(e.target.value)} placeholder="创办人简介" rows={4} className={field} />
          </div>

          {/* ===== 合规三层 ===== */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">跨境合规三层
              <span className="text-xs text-gray-400 ml-2 font-normal">JSON 数组格式（元素结构见下方占位示例）</span>
            </h3>
            <textarea value={aboutComplianceLayers} onChange={(e) => setAboutComplianceLayers(e.target.value)} placeholder='[{"layer":"第一层面","title":"合规的医疗卫生专业人员","points":["..."]}]' rows={8} className={jsonField} />
          </div>

          {/* ===== 购药流程 ===== */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">港医港药购药流程
              <span className="text-xs text-gray-400 ml-2 font-normal">JSON 数组格式（元素结构见下方占位示例）</span>
            </h3>
            <textarea value={aboutFlow} onChange={(e) => setAboutFlow(e.target.value)} placeholder='[{"step":"1","title":"线上视像问诊","desc":"..."}]' rows={8} className={jsonField} />
          </div>

          {/* ===== 跨国药厂合作 ===== */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">跨国药厂合作
              <span className="text-xs text-gray-400 ml-2 font-normal">JSON 数组格式（元素结构见下方占位示例）</span>
            </h3>
            <textarea value={aboutCoop} onChange={(e) => setAboutCoop(e.target.value)} placeholder='[{"title":"跨境药品供应链对接","desc":"..."}]' rows={6} className={jsonField} />
          </div>

          {/* ===== 政策背景 ===== */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">政策背景
              <span className="text-xs text-gray-400 ml-2 font-normal">JSON 数组格式（元素结构见下方占位示例）</span>
            </h3>
            <textarea value={aboutPolicyPoints} onChange={(e) => setAboutPolicyPoints(e.target.value)} placeholder='[{"title":"国家战略定调","desc":"..."}]' rows={6} className={jsonField} />
          </div>

          {/* ===== 发展历程 ===== */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">发展历程
              <span className="text-xs text-gray-400 ml-2 font-normal">JSON 数组格式（元素结构见下方占位示例）</span>
            </h3>
            <textarea value={aboutMilestones} onChange={(e) => setAboutMilestones(e.target.value)} placeholder='[{"year":"2020","title":"公司成立","desc":"..."}]' rows={8} className={jsonField} />
          </div>

          {/* ===== 联盟介绍 ===== */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">联盟介绍（香港国际个人医疗服务枢纽建设联盟）</h3>
            <textarea value={aboutAllianceIntro} onChange={(e) => setAboutAllianceIntro(e.target.value)} placeholder="联盟成立背景、政策依据与战略定位..." rows={10} className={field} />
          </div>

          {/* ===== 工作组 ===== */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">联盟工作组
              <span className="text-xs text-gray-400 ml-2 font-normal">JSON 数组格式（元素结构见下方占位示例）</span>
            </h3>
            <textarea value={aboutWorkingGroups} onChange={(e) => setAboutWorkingGroups(e.target.value)} placeholder='[{"name":"大湾区数码医疗","desc":"..."}]' rows={6} className={jsonField} />
          </div>

          {/* ===== 会员准则 ===== */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">会员邀请准则
              <span className="text-xs text-gray-400 ml-2 font-normal">JSON 数组格式（元素结构见下方占位示例）</span>
            </h3>
            <textarea value={aboutMemberCriteria} onChange={(e) => setAboutMemberCriteria(e.target.value)} placeholder='[{"title":"参与大湾区事务的记录","desc":"..."}]' rows={6} className={jsonField} />
          </div>

          {/* ===== 资质证书 ===== */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-700">资质证书
                <span className="text-xs text-gray-400 ml-2 font-normal">{credentials.length} 张证书</span>
              </h3>
              <button onClick={addCred} className="px-4 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors">+ 添加证书</button>
            </div>
            {credentials.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {credentials.map((cred, i) => (
                  <div key={cred.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <ImageUploader value={cred.imageUrl} onChange={(url) => updateCred(cred.id, 'imageUrl', url)} folder="credentials" label={cred.imageUrl ? `证书 ${i + 1}` : `证书 ${i + 1} — 点击或拖拽上传`} aspectRatio="4:3" />
                    <div className="flex items-center gap-2 mt-3">
                      <input value={cred.name} onChange={(e) => updateCred(cred.id, 'name', e.target.value)} placeholder="输入证书名称（如：互联网医院牌照）" className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy" />
                      <button onClick={() => removeCred(cred.id)} className="px-3 py-2 text-xs text-red-500 border border-red-200 rounded-lg hover:bg-red-50 shrink-0">删除</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400 mb-4 text-center py-8">👆 点击「+ 添加证书」开始添加</p>
            )}
            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <p className="text-xs text-gray-400">💡 先上传图片，再填写名称。修改后请点击保存。</p>
            </div>
          </div>

          {/* ===== 社会责任 ===== */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">社会责任</h3>
            <textarea value={aboutCSR} onChange={(e) => setAboutCSR(e.target.value)} placeholder="请输入企业社会责任相关内容..." rows={6} className={field} />
          </div>

          {/* ===== 保存 ===== */}
          <div className="flex justify-end">
            <button onClick={handleSave} disabled={saving} className="px-6 py-2.5 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors disabled:opacity-50">
              {saving ? '保存中...' : '保存全部设置'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
