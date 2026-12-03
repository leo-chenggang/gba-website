import maxmind, { CityResponse, Reader } from 'maxmind'
import path from 'path'

// DB-IP City Lite mmdb 离线解析（对齐 Plausible MaxMind 服务器端离线解析标准）
// 数据源：DB-IP (https://db-ip.com)，CC BY 4.0，可商用需署名
let lookup: Reader<CityResponse> | null = null
let loaded = false

export async function getGeoipLookup(): Promise<Reader<CityResponse> | null> {
  if (loaded) return lookup
  loaded = true
  try {
    lookup = await maxmind.open<CityResponse>(
      path.join(process.cwd(), 'lib', 'geoip', 'dbip-city-lite.mmdb')
    )
  } catch {
    lookup = null // mmdb 未下载时优雅降级
  }
  return lookup
}

export async function lookupIp(ip: string): Promise<{ country?: string; city?: string; region?: string }> {
  const reader = await getGeoipLookup()
  if (!reader) return {}
  try {
    const result = reader.get(ip)
    if (!result) return {}
    return {
      country: result.country?.names?.['zh-CN'] || result.country?.names?.en || result.country?.iso_code,
      city: result.city?.names?.['zh-CN'] || result.city?.names?.en,
      region: result.subdivisions?.[0]?.names?.['zh-CN'] || result.subdivisions?.[0]?.names?.en,
    }
  } catch {
    return {}
  }
}
