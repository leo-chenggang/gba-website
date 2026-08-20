import { NextRequest, NextResponse } from 'next/server'
import * as fs from 'fs'
import * as path from 'path'

interface SearchProduct { id: string; name: string; categories: string[] }
interface SearchIndex { products: SearchProduct[]; total_products: number }

let _index: SearchIndex | null = null
function getIndex(): SearchIndex {
  if (_index) return _index
  _index = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'search_index.json'), 'utf-8'))
  return _index!
}

// Build prefix trie from product names
function buildTrie(products: SearchProduct[]): Map<string, string[]> {
  const trie = new Map<string, string[]>()
  for (const p of products) {
    const nameLower = p.name.toLowerCase()
    for (let j = 1; j <= nameLower.length; j++) {
      const prefix = nameLower.slice(0, j)
      if (!trie.has(prefix)) {
        trie.set(prefix, [])
      }
      const arr = trie.get(prefix)!
      if (arr.length < 5 && !arr.includes(p.name)) {
        arr.push(p.name)
      }
    }
  }
  return trie
}

let _trie: Map<string, string[]> | null = null

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q')?.trim() || ''
  const limit = Math.min(parseInt(searchParams.get('limit') || '8'), 15)

  if (q.length < 1) {
    return NextResponse.json({ suggestions: [] })
  }

  const index = getIndex()

  // Build trie once
  if (!_trie) {
    _trie = buildTrie(index.products)
  }

  const lower = q.toLowerCase()
  const exact = _trie.get(lower) || []

  // If not enough exact matches, find closest prefix
  const suggestions: string[] = [...exact]
  if (suggestions.length < limit) {
    // Collect from first 5 matches starting with this prefix
    const prefixMatches: string[] = []
    const trieArr = Array.from(_trie.entries())
    for (const [key, vals] of trieArr) {
      if (key.startsWith(lower) && key !== lower) {
        for (const v of vals) {
          if (!suggestions.includes(v)) {
            prefixMatches.push(v)
          }
        }
        if (prefixMatches.length >= limit) break
      }
    }
    for (const s of prefixMatches) {
      if (suggestions.length >= limit) break
      if (!suggestions.includes(s)) suggestions.push(s)
    }
  }

  return NextResponse.json({
    suggestions: suggestions.slice(0, limit),
    query: q,
  })
}
