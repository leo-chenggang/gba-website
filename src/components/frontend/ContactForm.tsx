'use client'

import { useState } from 'react'

export default function ContactForm({ email }: { email: string }) {
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!email) {
      alert('暂不支持在线发送，请通过邮箱联系我们')
      return
    }
    const form = e.currentTarget
    const referralOrgVal = (form.querySelector('#referralOrg') as HTMLInputElement)?.value?.trim()
    if (!referralOrgVal) {
      alert('请填写合作伙伴推荐（机构代码）')
      return
    }
    setSending(true)
    const data = {
      name: (form.querySelector('#name') as HTMLInputElement)?.value,
      fromEmail: (form.querySelector('#fromEmail') as HTMLInputElement)?.value,
      message: (form.querySelector('#message') as HTMLTextAreaElement)?.value,
      referralOrg: (form.querySelector('#referralOrg') as HTMLInputElement)?.value,
      referralName: (form.querySelector('#referralName') as HTMLInputElement)?.value,
    }

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (res.ok) {
        setSent(true)
        form.reset()
      } else {
        const err = await res.json()
        alert(err.error || '发送失败，请直接发送邮件至 ' + email)
      }
    } catch {
      alert('发送失败，请直接发送邮件至 ' + email)
    }
    setSending(false)
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-8">
      <h2 className="text-xl font-bold text-[#0A2647] mb-6">发送消息</h2>

      {sent ? (
        <div className="text-center py-8">
          <p className="text-3xl mb-3">✅</p>
          <p className="text-gray-700 font-semibold mb-2">消息已发送！</p>
          <p className="text-sm text-gray-500">我们将在 1-2 个工作日内回复</p>
          <button
            onClick={() => setSent(false)}
            className="mt-4 text-sm text-[#1E6FBF] hover:underline"
          >
            发送新消息
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-xs text-gray-500 mb-1">您的姓名 *</label>
            <input
              id="name"
              type="text"
              required
              placeholder="请输入您的姓名"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
            />
          </div>
          <div>
            <label htmlFor="fromEmail" className="block text-xs text-gray-500 mb-1">您的邮箱 *</label>
            <input
              id="fromEmail"
              type="email"
              required
              placeholder="请输入您的邮箱地址"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
            />
          </div>
          <div>
            <label htmlFor="message" className="block text-xs text-gray-500 mb-1">留言内容 *</label>
            <textarea
              id="message"
              required
              rows={4}
              placeholder="请输入您想咨询的内容..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647] resize-y"
            />
          </div>
          <div>
            <label htmlFor="referralOrg" className="block text-xs text-gray-500 mb-1">合作伙伴推荐（机构代码）<span className="text-red-500">*</span></label>
            <input
              id="referralOrg"
              type="text"
              required
              placeholder="必填，请填写为您转介的机构代码"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
            />
          </div>
          <div>
            <label htmlFor="referralName" className="block text-xs text-gray-500 mb-1">推荐人姓名</label>
            <input
              id="referralName"
              type="text"
              placeholder="选填"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2647]"
            />
          </div>
          <button
            type="submit"
            disabled={sending || !email}
            className="w-full px-6 py-3 bg-[#0A2647] text-white text-sm font-semibold rounded-lg hover:bg-[#0d3060] transition-colors disabled:opacity-50"
          >
            {!email ? '请先设置联系邮箱' : sending ? '发送中...' : '发送消息'}
          </button>
          {!email && (
            <p className="text-xs text-gray-400 text-center">
              请在后台「全局设置」中配置联系邮箱后启用在线发送
            </p>
          )}
        </form>
      )}
    </div>
  )
}
