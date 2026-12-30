import bcrypt from 'bcryptjs'
import prisma from '../src/lib/prisma.ts'

// 幂等 seed：默认香港注册药剂师测试账号
async function main() {
  const email = 'pharmacist@gbals.hk'
  const existing = await prisma.pharmacistUser.findUnique({ where: { email } })
  if (existing) {
    console.log('药剂师账号已存在，跳过（如需重置请先删除）')
    return
  }
  const passwordHash = bcrypt.hashSync('Pharm@2026', 10)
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
  console.log('✅ 药剂师账号已创建: pharmacist@gbals.hk / Pharm@2026')
}

main()
  .catch((e) => {
    console.error('❌ seed 失败:', e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
