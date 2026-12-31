'use client'

import { useEffect, useState, useCallback } from 'react'
import ImageUploader from '@/components/ui/ImageUploader'
import { Search } from 'lucide-react'

interface HkfcpProduct {
  id: number
  name: string
  price: number
  source: string
  imageUrl: string | null
  description: string | null
  categories: string
}

const PAGE_SIZE = 20

export default function ProductsPage() {
  const [products, setProducts] = useState<HkfcpProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [searchInput, setSearchInput] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  // 行内编辑
  const [editId, setEditId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<{ name: string; imageUrl: string; description: string } | null>(null)
  const [editSaving, setEditSaving] = useState(false)

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const load = useCallback(() => {
    setLoading(true)
    const q = query ? `&q=${encodeURIComponent(query)}` : ''
    fetch(`/api/hkfcp-products?page=${page}&pageSize=${PAGE_SIZE}${q}`)
      .then((r) => r.json())
      .then((d) => { setProducts(d.products || []); setTotal(d.total || 0); setLoading(false) })
      .catch(() => setLoading(false))
  }, [query, page])

  useEffect(() => { load() }, [load])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    setQuery(searchInput.trim())
  }

  const startEdit = (p: HkfcpProduct) => {
    setEditId(p.id)
    setEditForm({ name: p.name, imageUrl: p.imageUrl || '', description: p.description || '' })
  }

  const handleEditSave = async () => {
    if (!editForm) return
    if (!editForm.name.trim()) return alert('药名不能为空')
    setEditSaving(true)
    try {
      const res = await fetch(`/api/hkfcp-products/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        alert(errData.error || '保存失败，请重试')
      } else {
        setEditId(null)
        setEditForm(null)
        load()
      }
    } catch (err) {
      alert('网络错误，请重试')
    } finally {
      setEditSaving(false)
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">搜索药品管理</h2>
        <p className="text-sm text-gray-500 mt-1">共 {total} 种药品，可编辑药名、功能描述与图片（前端搜索框同步显示）</p>
      </div>

      {/* 搜索框 */}
      <form onSubmit={handleSearch} className="mb-5 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="搜索药名，例如：Panadol / 膽固醇 / 益生菌..."
            className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft transition-colors shrink-0"
        >
          搜索
        </button>
        {query && (
          <button
            type="button"
            onClick={() => { setSearchInput(''); setQuery(''); setPage(1) }}
            className="px-4 py-2.5 text-sm text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors shrink-0"
          >
            清空
          </button>
        )}
      </form>

      {/* 列表 */}
      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">加载中...</div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center text-gray-400">
          <p className="text-4xl mb-3">💊</p>
          <p className="text-sm">未找到相关药品</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-5 py-3 font-semibold text-gray-600 w-16">图片</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">药名</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">来源</th>
                <th className="text-left px-5 py-3 font-semibold text-gray-600">功能描述</th>
                <th className="text-right px-5 py-3 font-semibold text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map((p) =>
                editId === p.id && editForm ? (
                  /* 行内编辑行 */
                  <tr key={p.id}>
                    <td colSpan={5} className="p-0">
                      <div className="p-5 bg-blue-50/40">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">药名 *</label>
                            <input
                              value={editForm.name}
                              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">功能描述</label>
                            <textarea
                              value={editForm.description}
                              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                              rows={2}
                              placeholder="药品功能、适应症、用法等说明"
                              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-navy resize-y"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <ImageUploader
                              value={editForm.imageUrl}
                              onChange={(url) => setEditForm({ ...editForm, imageUrl: url })}
                              folder="products"
                              label="药品图片"
                              aspectRatio="1:1"
                            />
                          </div>
                        </div>
                        <div className="flex gap-3">
                          <button onClick={handleEditSave} disabled={editSaving}
                            className="px-5 py-2 bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-navy-soft disabled:opacity-60"
                          >
                            {editSaving ? '保存中...' : '保存'}
                          </button>
                          <button onClick={() => { setEditId(null); setEditForm(null) }}
                            className="px-5 py-2 bg-gray-100 text-gray-600 text-sm font-semibold rounded-lg hover:bg-gray-200"
                          >
                            取消
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  /* 普通展示行 */
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="w-10 h-10 bg-gray-50 rounded-lg overflow-hidden flex items-center justify-center">
                        {p.imageUrl ? (
                          <img src={p.imageUrl} alt={p.name} className="max-w-full max-h-full object-contain" />
                        ) : (
                          <span className="text-gray-400 text-xs">💊</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className="font-medium text-gray-800">{p.name}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-brand-navy/5 text-brand-navy">
                        {p.source}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-xs text-gray-500 line-clamp-2 max-w-xs block">
                        {p.description || <span className="text-gray-300">未填写</span>}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button onClick={() => startEdit(p)}
                        className="px-3 py-1.5 text-xs font-medium text-brand-navy border border-brand-navy/20 rounded-lg hover:bg-brand-navy/5"
                      >
                        编辑
                      </button>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>

          {/* 分页 */}
          <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between text-sm">
            <span className="text-gray-500">第 {page} / {totalPages} 页 · 共 {total} 条</span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="px-3 py-1.5 text-xs font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                上一页
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="px-3 py-1.5 text-xs font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                下一页
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
