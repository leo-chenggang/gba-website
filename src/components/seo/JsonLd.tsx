// 通用 JSON-LD 结构化数据渲染组件（06 §五）
// 强制转义 `<` 防 XSS 注入（.replace(/</g, '\\u003c')）
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  )
}
