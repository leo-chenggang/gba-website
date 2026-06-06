'use client'

import { useEffect, useState } from 'react'

interface ContactMessage {
  id: number
  name: string
  email: string
  message: string
  read: boolean
  createdAt: string
}

export default function MessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/contact')
      .then((r) => r.json())
      .then((d) => { setMessages(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">客户留言</h2>
        <p className="text-sm text-gray-500 mt-1">共 {messages.length} 条留言</p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">加载中...</div>
      ) : messages.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center text-gray-400">
          <p className="text-4xl mb-3">📭</p>
          <p className="text-sm">暂无留言</p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`bg-white rounded-xl shadow-sm border p-5 ${
                m.read ? 'border-gray-100' : 'border-[#1E6FBF]/30 bg-blue-50/30'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className="font-semibold text-gray-800">{m.name}</span>
                  <span className="text-xs text-gray-400 ml-3">{m.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  {!m.read && (
                    <span className="px-2 py-0.5 bg-[#1E6FBF] text-white text-xs rounded-full">新</span>
                  )}
                  <span className="text-xs text-gray-400">
                    {new Date(m.createdAt).toLocaleString('zh-CN')}
                  </span>
                </div>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{m.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
