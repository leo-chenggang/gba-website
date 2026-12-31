import bcrypt from 'bcryptjs'
import prisma from '../src/lib/prisma.ts'

// 生产防污染：NODE_ENV=production 且未显式 ALLOW_PROD_SEED=true 时拒绝执行
if (process.env.NODE_ENV === 'production' && process.env.ALLOW_PROD_SEED !== 'true') {
  console.error('❌ 生产环境禁止执行 seed（除非显式设置 ALLOW_PROD_SEED=true）')
  process.exit(1)
}

// 幂等 seed：香港注册药剂师账号（初始密码从环境变量读取，禁止硬编码）
async function main() {
  const email = process.env.PHARMACIST_SEED_EMAIL || 'pharmacist@gbals.hk'
  const initialPassword = process.env.PHARMACIST_INITIAL_PASSWORD
  if (!initialPassword) {
    throw new Error('缺少 PHARMACIST_INITIAL_PASSWORD 环境变量（禁止硬编码初始密码）')
  }
  const existing = await prisma.pharmacistUser.findUnique({ where: { email } })
  if (existing) {
    console.log('药剂师账号已存在，跳过（如需重置请先删除）')
    return
  }
  const passwordHash = bcrypt.hashSync(initialPassword, 10)
  await prisma.pharmacistUser.create({
    data: {
      email,
      passwordHash,
      displayName: '陈药师（HK Reg. Pharmacist）',
      hkLicenseNo: 'HK-REG-PHARM-DEMO',
      role: 'PHARMACIST',
      isActive: true,
    },
  })
  console.log(`✅ 药剂师账号已创建: ${email}`)
}

main()
  .catch((e) => {
    console.error('❌ seed 失败:', e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
