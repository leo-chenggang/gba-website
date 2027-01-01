// ═══ Capability-Based RBAC 权限矩阵（FIX_01 §2.2）═══
// 显式白名单，默认拒绝（Deny-by-default）。角色与 P2_07 CMS 多角色体系对齐。

export const ADMIN_ROLES = [
  'SUPER_ADMIN',
  'ADMIN',
  'CONTENT_EDITOR',
  'AUDITOR',
] as const
export type AdminRole = (typeof ADMIN_ROLES)[number]

export const PERMISSIONS = [
  'partner_org:read',
  'partner_org:create',
  'partner_org:update',
  'partner_org:suspend',
  'partner_org:delete',
  'partner_code:read',
  'partner_code:issue_trial',
  'partner_code:issue_batch',
  'partner_code:rotate',
  'device:read',
  'device:revoke',
  'audit:read',
] as const
export type Permission = (typeof PERMISSIONS)[number]

// 显式白名单，默认拒绝（Deny-by-default）
export const ROLE_PERMISSIONS: Readonly<Record<AdminRole, readonly Permission[]>> = {
  SUPER_ADMIN: [
    'partner_org:read',
    'partner_org:create',
    'partner_org:update',
    'partner_org:suspend',
    'partner_org:delete',
    'partner_code:read',
    'partner_code:issue_trial',
    'partner_code:issue_batch',
    'partner_code:rotate',
    'device:read',
    'device:revoke',
    'audit:read',
  ],
  ADMIN: [
    'partner_org:read',
    'partner_org:create',
    'partner_org:update',
    'partner_org:suspend',
    // 明确不含 partner_org:delete（防止误删/越权销毁历史关联数据）
    'partner_code:read',
    'partner_code:issue_trial',
    'partner_code:issue_batch',
    'partner_code:rotate',
    'device:read',
    'device:revoke',
    'audit:read',
  ],
  CONTENT_EDITOR: [
    // P2_07 CMS 权限在此扩展，例如 'content:read' | 'content:write'
    // 明确不含任何 partner_org / partner_code / device / audit 权限
  ],
  AUDITOR: [
    'partner_org:read',
    'partner_code:read',
    'device:read',
    'audit:read',
  ],
} as const

export function hasPermission(role: AdminRole, permission: Permission): boolean {
  const granted = ROLE_PERMISSIONS[role]
  return Array.isArray(granted) && granted.includes(permission)
}

export function hasAllPermissions(
  role: AdminRole,
  required: readonly Permission[]
): boolean {
  return required.every((p) => hasPermission(role, p))
}
