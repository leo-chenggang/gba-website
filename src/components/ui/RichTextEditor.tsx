'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import {
  Bold, Italic, Strikethrough, Heading2, List, ListOrdered,
  Quote, Link2, Image as ImageIcon, Undo, Redo, RemoveFormatting,
} from 'lucide-react'

interface Props {
  value: string
  onChange: (html: string) => void
  placeholder?: string
  minHeight?: number
}

export default function RichTextEditor({ value, onChange, placeholder, minHeight = 300 }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
      Link.configure({ openOnClick: false, autolink: true }),
    ],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class: 'rich-text-editor focus:outline-none px-4 py-3 text-sm text-gray-700 leading-relaxed',
        'data-placeholder': placeholder || '请输入内容...',
      },
    },
  })

  if (!editor) return null

  const btn = (active: boolean) =>
    `p-1.5 rounded-md transition-colors ${
      active ? 'bg-brand-navy text-white' : 'text-gray-500 hover:bg-gray-200'
    }`

  const addImage = () => {
    const url = prompt('请输入图片 URL（或从媒体库复制）')
    if (url) editor.chain().focus().setImage({ src: url }).run()
  }

  const addLink = () => {
    const prev = editor.getAttributes('link').href
    const url = prompt('请输入链接 URL', prev || '')
    if (url === null) return
    if (url === '') { editor.chain().focus().extendMarkRange('link').unsetLink().run(); return }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
      {/* 工具栏 */}
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-gray-200 bg-gray-50 sticky top-0 z-10">
        <button type="button" title="加粗" onClick={() => editor.chain().focus().toggleBold().run()}
          className={btn(editor.isActive('bold'))}><Bold className="w-4 h-4" /></button>
        <button type="button" title="斜体" onClick={() => editor.chain().focus().toggleItalic().run()}
          className={btn(editor.isActive('italic'))}><Italic className="w-4 h-4" /></button>
        <button type="button" title="删除线" onClick={() => editor.chain().focus().toggleStrike().run()}
          className={btn(editor.isActive('strike'))}><Strikethrough className="w-4 h-4" /></button>

        <span className="w-px h-5 bg-gray-300 mx-1" />

        <button type="button" title="标题" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={btn(editor.isActive('heading', { level: 2 }))}><Heading2 className="w-4 h-4" /></button>
        <button type="button" title="无序列表" onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={btn(editor.isActive('bulletList'))}><List className="w-4 h-4" /></button>
        <button type="button" title="有序列表" onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={btn(editor.isActive('orderedList'))}><ListOrdered className="w-4 h-4" /></button>
        <button type="button" title="引用" onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={btn(editor.isActive('blockquote'))}><Quote className="w-4 h-4" /></button>

        <span className="w-px h-5 bg-gray-300 mx-1" />

        <button type="button" title="插入链接" onClick={addLink}
          className={btn(editor.isActive('link'))}><Link2 className="w-4 h-4" /></button>
        <button type="button" title="插入图片" onClick={addImage}
          className={btn(false)}><ImageIcon className="w-4 h-4" /></button>

        <span className="w-px h-5 bg-gray-300 mx-1" />

        <button type="button" title="撤销" onClick={() => editor.chain().focus().undo().run()}
          className={btn(false)}><Undo className="w-4 h-4" /></button>
        <button type="button" title="重做" onClick={() => editor.chain().focus().redo().run()}
          className={btn(false)}><Redo className="w-4 h-4" /></button>
        <button type="button" title="清除格式" onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
          className={btn(false)}><RemoveFormatting className="w-4 h-4" /></button>
      </div>

      {/* 编辑区 */}
      <EditorContent editor={editor} style={{ minHeight }} />
    </div>
  )
}
