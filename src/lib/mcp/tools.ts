// 07 §二：MCP 只读工具适配层（标准 JSON-Schema Tool Definition）
// 供未来内部 Agent 或授权外部 AI 平台通过独立 MCP Endpoint/stdio 安全调用
// 铁律：角色硬隔离（patient 不可读 doctor 专属片）+ 只读（draft_ticket 仅创建待审草稿，绝不自动下处方）

export interface McpToolDefinition {
  name: string
  description: string
  inputSchema: {
    type: 'object'
    properties: Record<string, unknown>
    required?: string[]
  }
  readOnly: boolean
  targetRole?: 'all' | 'patient' | 'doctor' | 'pharmacist'
}

export const MCP_TOOLS: McpToolDefinition[] = [
  {
    name: 'gba_search_knowledge',
    description:
      '检索港壹医封闭药学知识库（KnowledgeChunk）。强制按 targetRole 硬隔离：patient 只能读患者向科普片，doctor 可读学术向深水片。',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: '检索问句' },
        role: { type: 'string', enum: ['patient', 'doctor'], description: '调用方角色' },
        orgCode: { type: 'string', description: '白标机构代码（可选，用于机构专属切片过滤）' },
      },
      required: ['query', 'role'],
    },
    readOnly: true,
    targetRole: 'all',
  },
  {
    name: 'gba_check_ddi',
    description:
      '确定性药物联用冲突筛查（DDI）。含危急 12 词 0ms 熔断优先，全角色可用。仅计算，不落库。',
    inputSchema: {
      type: 'object',
      properties: {
        drugs: { type: 'array', items: { type: 'string' }, description: '药名/成分列表（1..10）' },
      },
      required: ['drugs'],
    },
    readOnly: true,
    targetRole: 'all',
  },
  {
    name: 'gba_get_drug_family',
    description: '按 slug 获取药品家族公开信息（仅 isActive 且未软删）。',
    inputSchema: {
      type: 'object',
      properties: {
        slug: { type: 'string', description: '家族标识（norvasc/olmetec 等）' },
      },
      required: ['slug'],
    },
    readOnly: true,
    targetRole: 'all',
  },
  {
    name: 'gba_search_hkfcp_products',
    description: '搜索香港注册药品（HKFCP）商品库。公开。',
    inputSchema: {
      type: 'object',
      properties: {
        q: { type: 'string', description: '关键字（中英文/拼音模糊）' },
        limit: { type: 'integer', description: '返回数量（1..30）', default: 20 },
      },
      required: ['q'],
    },
    readOnly: true,
    targetRole: 'all',
  },
  {
    name: 'gba_list_org_skus',
    description: '按白标机构代码列出可售 SKU 目录（强制 orgCode 白名单过滤，防越权）。',
    inputSchema: {
      type: 'object',
      properties: {
        orgCode: { type: 'string', description: '机构管理码' },
      },
      required: ['orgCode'],
    },
    readOnly: true,
    targetRole: 'all',
  },
  {
    name: 'gba_draft_ticket',
    description:
      '创建待审草稿工单（HITL）。仅创建草稿转香港药剂师复核，绝不自动下处方或发送最终药师建议。',
    inputSchema: {
      type: 'object',
      properties: {
        orgCode: { type: 'string', description: '归属机构码' },
        mode: { type: 'string', enum: ['patient', 'doctor'] },
        question: { type: 'string', description: '咨询问题（脱敏后入库）' },
        sessionId: { type: 'string', description: '匿名会话 ID' },
      },
      required: ['mode', 'question'],
    },
    readOnly: false,
    targetRole: 'all',
  },
]
