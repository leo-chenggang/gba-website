import prisma from '../src/lib/prisma'

async function main() {
  const existing = await prisma.socialLink.count()
  if (existing > 0) {
    console.log('SocialLink 已有数据，跳过 seed')
    return
  }
  await prisma.socialLink.createMany({
    data: [
      { type: 'wechat', name: '官方公众号', account: '', sortOrder: 1 },
      { type: 'linkedin', name: '官方 LinkedIn', url: '', sortOrder: 2 },
    ],
  })
  console.log('SocialLink seed 完成（2 个占位，请在后台填写真实账号/链接）')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
