// npx tsx prisma/seed-products.ts
import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

interface Product {
  id: number | string
  name: string
  price: number
  sale_price?: number | null
  type: string
  in_stock: boolean
  categories: string[]
  attributes: string[]
  source: string
  rating?: number | null
  reviews?: number | null
  specs?: Record<string, string> | null
}

async function main() {
  const dataPath = path.join(__dirname, '..', 'data', 'products.json')
  const products: Product[] = JSON.parse(fs.readFileSync(dataPath, 'utf-8'))

  console.log(`Seeding ${products.length} products...`)

  // Clean existing
  await prisma.hkfcpProduct.deleteMany()

  // Insert in batches with auto-increment IDs
  const BATCH = 100
  let nextId = 1
  for (let i = 0; i < products.length; i += BATCH) {
    const batch = products.slice(i, i + BATCH)
    await Promise.all(
      batch.map((p) =>
        prisma.hkfcpProduct.create({
          data: {
            id: nextId++,
            name: p.name,
            price: p.price,
            salePrice: p.sale_price ?? null,
            type: p.type || '簡單',
            inStock: p.in_stock ?? true,
            categories: JSON.stringify(p.categories || []),
            attributes: JSON.stringify(p.attributes || []),
            source: p.source || 'HK Pharm',
            rating: p.rating ?? null,
            reviews: p.reviews ?? null,
            specs: p.specs ? JSON.stringify(p.specs) : null,
          },
        })
      )
    )
    console.log(`  Batch ${Math.floor(i / BATCH) + 1}/${Math.ceil(products.length / BATCH)}`)
  }

  const count = await prisma.hkfcpProduct.count()
  console.log(`✅ Seeded ${count} products`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
