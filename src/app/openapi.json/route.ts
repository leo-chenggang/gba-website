import { SITE_URL } from '@/lib/config/site'

// 07 §一：OpenAPI 3.1 只读契约（严禁暴露 /api/admin、/api/pharmacist、/api/leads、/api/analytics 内部端点）
export const revalidate = 3600

export async function GET() {
  const doc = {
    openapi: '3.1.0',
    info: {
      title: '港壹醫 GBA Life Science 公开数据 API',
      version: '5.0.0',
      description:
        '港壹医（大湾区生命科技）公开只读数据 API。仅供 AI Agent 与授权第三方检索香港已复核药品、两地药名对照、处方药配对、权益包目录与 DDI 联用筛查。所有端点均为只读（DDI 筛查为确定性计算，不落库）。',
    },
    servers: [{ url: SITE_URL }],
    paths: {
      '/api/products/search': {
        get: {
          operationId: 'searchProducts',
          summary: '四路 RRF 融合搜索 HKFCP 商品',
          parameters: [
            { name: 'q', in: 'query', required: true, schema: { type: 'string', minLength: 1, maxLength: 80 } },
            { name: 'limit', in: 'query', required: false, schema: { type: 'integer', minimum: 1, maximum: 30, default: 20 } },
          ],
          responses: { 200: { description: '商品列表' } },
        },
      },
      '/api/products/autocomplete': {
        get: {
          operationId: 'autocompleteProducts',
          summary: '自动补全建议',
          parameters: [
            { name: 'q', in: 'query', required: true, schema: { type: 'string', minLength: 1, maxLength: 40 } },
          ],
          responses: { 200: { description: '补全建议' } },
        },
      },
      '/api/drug-comparison': {
        get: {
          operationId: 'listDrugComparisons',
          summary: '内地/香港两地药名对照表',
          parameters: [
            { name: 'page', in: 'query', required: false, schema: { type: 'integer', minimum: 1, default: 1 } },
            { name: 'pageSize', in: 'query', required: false, schema: { type: 'integer', minimum: 1, maximum: 100, default: 50 } },
          ],
          responses: { 200: { description: '对照表' } },
        },
      },
      '/api/pairings': {
        get: {
          operationId: 'listPairings',
          summary: '处方药与营养素配对指南',
          parameters: [
            { name: 'drugFamilyId', in: 'query', required: false, schema: { type: 'integer' } },
            { name: 'page', in: 'query', required: false, schema: { type: 'integer', minimum: 1, default: 1 } },
            { name: 'pageSize', in: 'query', required: false, schema: { type: 'integer', minimum: 1, maximum: 100, default: 50 } },
          ],
          responses: { 200: { description: '配对列表' } },
        },
      },
      '/api/rights': {
        get: {
          operationId: 'listRightsPackages',
          summary: '公开权益包方案目录',
          parameters: [
            { name: 'orgCode', in: 'query', required: false, schema: { type: 'string' } },
            { name: 'tier', in: 'query', required: false, schema: { type: 'string' } },
          ],
          responses: { 200: { description: '权益包目录' } },
        },
      },
      '/api/doctor/drugs': {
        get: {
          operationId: 'listDoctorDrugs',
          summary: '医生学术端药品库（仅学术字段）',
          parameters: [
            { name: 'q', in: 'query', required: false, schema: { type: 'string' } },
            { name: 'category', in: 'query', required: false, schema: { type: 'string' } },
          ],
          responses: { 200: { description: '学术药品库' } },
        },
      },
      '/api/doctor/ddi-check': {
        post: {
          operationId: 'checkDdi',
          summary: '确定性 DDI 联用冲突筛查（不落库）',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['drugs'],
                  properties: {
                    drugs: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 10 },
                  },
                },
              },
            },
          },
          responses: { 200: { description: 'DDI 筛查结果' } },
        },
      },
      '/api/org/verify': {
        get: {
          operationId: 'verifyOrgCode',
          summary: '校验白标机构代码是否有效',
          parameters: [
            { name: 'code', in: 'query', required: true, schema: { type: 'string' } },
          ],
          responses: { 200: { description: '机构校验结果' } },
        },
      },
    },
  }

  return Response.json(doc, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}
