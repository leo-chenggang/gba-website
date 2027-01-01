import { describe, it, expect } from 'vitest'
import {
  ADMIN_ROLES,
  PERMISSIONS,
  ROLE_PERMISSIONS,
  hasPermission,
  hasAllPermissions,
} from '@/lib/auth/permissions'

describe('FIX_01 Capability-Based RBAC 权限矩阵（§7.1 Role×Endpoint）', () => {
  it('角色枚举包含 4 个角色（对齐 P2_07）', () => {
    expect(ADMIN_ROLES).toEqual(['SUPER_ADMIN', 'ADMIN', 'CONTENT_EDITOR', 'AUDITOR'])
  })

  it('权限枚举包含 12 个权限点', () => {
    expect(PERMISSIONS).toHaveLength(12)
  })

  it('SUPER_ADMIN 拥有全部权限', () => {
    for (const p of PERMISSIONS) {
      expect(hasPermission('SUPER_ADMIN', p), `SUPER_ADMIN 缺 ${p}`).toBe(true)
    }
  })

  it('ADMIN 除 partner_org:delete 外拥有全部权限（消除 RBAC 倒挂）', () => {
    for (const p of PERMISSIONS) {
      if (p === 'partner_org:delete') {
        expect(hasPermission('ADMIN', p)).toBe(false)
      } else {
        expect(hasPermission('ADMIN', p), `ADMIN 缺 ${p}`).toBe(true)
      }
    }
  })

  it('CONTENT_EDITOR 无任何 partner_org / partner_code / device / audit 权限', () => {
    for (const p of PERMISSIONS) {
      expect(hasPermission('CONTENT_EDITOR', p), `CONTENT_EDITOR 不应有 ${p}`).toBe(false)
    }
  })

  it('AUDITOR 仅有只读权限，一切变更权限返回 403', () => {
    const readOnly = ['partner_org:read', 'partner_code:read', 'device:read', 'audit:read']
    for (const p of PERMISSIONS) {
      if (readOnly.includes(p)) {
        expect(hasPermission('AUDITOR', p), `AUDITOR 缺只读权限 ${p}`).toBe(true)
      } else {
        expect(hasPermission('AUDITOR', p), `AUDITOR 不应有写权限 ${p}`).toBe(false)
      }
    }
  })

  it('hasAllPermissions 全满足才通过', () => {
    expect(hasAllPermissions('ADMIN', ['partner_org:update', 'partner_org:create'])).toBe(true)
    expect(hasAllPermissions('ADMIN', ['partner_org:update', 'partner_org:delete'])).toBe(false)
    expect(hasAllPermissions('SUPER_ADMIN', ['partner_org:delete', 'partner_code:rotate'])).toBe(true)
  })

  it('显式白名单，未知权限默认拒绝（Deny-by-default）', () => {
    expect(hasPermission('ADMIN', 'nonexistent:perm' as never)).toBe(false)
    expect(ROLE_PERMISSIONS.ADMIN).not.toContain('partner_org:delete')
  })
})
