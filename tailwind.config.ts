import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy:  '#0A2647',
          gold:  '#C9A84C',
          blue:  '#1E6FBF',
          light: '#F4F7FB',
          dark:  '#1A1A2E',
          gray:  '#6B7280',
          green: '#10B981',
          red:   '#EF4444',
        },
        // 慢病权益包频道专属（对齐设计方案 V1.0 §3.1 色彩规范）
        clinical: {
          navy:    '#0F2D52', // 深海医蓝 · 品牌主色
          teal:    '#0E7C7B', // 临床青绿 · 专业辅色
          canvas:  '#F6F8FA', // 浅雾灰画布
          red:     '#C62828', // 医疗红 · 高危警示
          redSoft: '#FDECEA', // 医疗红浅底
          amber:   '#B45309', // 琥珀橙 · 核验提示
          amberSoft:'#FEF3C7',// 琥珀橙浅底
          blue:    '#1D4ED8', // 静谧蓝 · 正向科普
          blueSoft:'#EFF6FF', // 静谧蓝浅底
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
