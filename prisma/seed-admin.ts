import bcrypt from 'bcryptjs'
import prisma from '../src/lib/prisma.ts'

// 生产防污染：NODE_ENV=production 且未显式 ALLOW_PROD_SEED=true 时拒绝执行
if (process.env.NODE_ENV === 'production' && process.env.ALLOW_PROD_SEED !== 'true') {
  console.error('❌ 生产环境禁止执行 seed（除非显式设置 ALLOW_PROD_SEED=true）')
  process.exit(1)
}

// 幂等 seed：多角色管理员初始账号（密码从环境变量读取，禁止硬编码）
async function main() {
  const email = process.env.ADMIN_SEED_EMAIL || 'admin@gbals.hk'
  const initialPassword = process.env.ADMIN_SEED_PASSWORD
  if (!initialPassword) {
    throw new Error('缺少 ADMIN_SEED_PASSWORD 环境变量（禁止硬编码初始密码）')
  }
  const existing = await prisma.adminUser.findUnique({ where: { email } })
  if (existing) {
    console.log(`管理员账号已存在: ${email}（角色 ${existing.role}），跳过`)
    return
  }
  const passwordHash = bcrypt.hashSync(initialPassword, 12) // bcrypt cost 12
  await prisma.adminUser.create({
    data: {
      email,
      displayName: '超级管理员',
      passwordHash,
      role: 'SUPER_ADMIN',
      isActive: true,
    },
  })
  console.log(`✅ 管理员账号已创建: ${email}（SUPER_ADMIN）`)
}

main()
  .catch((e) => {
    console.error('❌ seed 失败:', e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
