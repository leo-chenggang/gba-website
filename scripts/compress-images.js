// 存量图片压缩脚本（05 §四：>200KB 图片压到 <200KB）
// 用法：node scripts/compress-images.js
const sharp = require('sharp')
const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..', 'public', 'uploads')
const LIMIT = 200 * 1024

function walk(dir, acc = []) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f)
    const st = fs.statSync(p)
    if (st.isDirectory()) walk(p, acc)
    else if (st.size > LIMIT && /\.(webp|png|jpe?g)$/i.test(f)) acc.push(p)
  }
  return acc
}

async function compress(p) {
  const original = fs.statSync(p).size
  const meta = await sharp(p).metadata()
  let buf
  let quality = 80
  // 第一轮：降 quality（webp 有效区间 50-80）
  do {
    buf = await sharp(p).webp({ quality }).toBuffer()
    quality -= 5
  } while (buf.length > LIMIT && quality >= 50)
  // 第二轮：还超则限宽（等比缩放）
  if (buf.length > LIMIT) {
    const maxW = Math.max(640, Math.floor(meta.width * Math.sqrt(LIMIT / buf.length)))
    buf = await sharp(p).resize({ width: maxW, withoutEnlargement: true }).webp({ quality: 70 }).toBuffer()
  }
  fs.writeFileSync(p, buf)
  console.log(
    `${path.relative(ROOT, p)}  ${meta.width}x${meta.height}  ${(original / 1024).toFixed(0)}KB → ${(buf.length / 1024).toFixed(0)}KB`
  )
}

;(async () => {
  const targets = walk(ROOT)
  console.log(`待压缩 ${targets.length} 张（>${LIMIT / 1024}KB）\n`)
  for (const p of targets) await compress(p)
  console.log('\n完成')
})()
