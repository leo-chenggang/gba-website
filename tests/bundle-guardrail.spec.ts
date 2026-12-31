import { describe, it, expect } from 'vitest'
import { evaluateDdiRules } from '../src/lib/ddi/evaluate-ddi'

describe('P2_06 仅警示不阻断 DDI 引擎（Advisory-Only V2.0）', () => {
  it('RX-11 + SUP-04 → L3_CRITICAL_WARN，blocked=false，需 ack + 药剂师复核，命中 P2-DDI-01/12', () => {
    const r = evaluateDdiRules(['RX-11', 'SUP-04'])
    expect(r.blocked).toBe(false)
    expect(r.highestRiskLevel).toBe('L3_CRITICAL_WARN')
    expect(r.requiresAck).toBe(true)
    expect(r.pharmacistReviewRequired).toBe(true)
    const ruleIds = r.warnings.map((w) => w.ruleId)
    expect(ruleIds).toContain('P2-DDI-01')
    expect(ruleIds).toContain('P2-DDI-12')
    const ddi01 = r.warnings.find((w) => w.ruleId === 'P2-DDI-01')
    expect(ddi01?.action).toBe('warn_critical_ack')
  })

  it('RX-07 + SUP-05 → L2_MODERATE_WARN（P2-DDI-02），需 ack + 药剂师复核', () => {
    const r = evaluateDdiRules(['RX-07', 'SUP-05'])
    expect(r.blocked).toBe(false)
    expect(r.highestRiskLevel).toBe('L2_MODERATE_WARN')
    expect(r.pharmacistReviewRequired).toBe(true)
    expect(r.requiresAck).toBe(true)
    expect(r.warnings.some((w) => w.ruleId === 'P2-DDI-02')).toBe(true)
  })

  it('RX-15 + RX-11 → L3_CRITICAL_WARN（P2-DDI-10 BCRP 抑制）', () => {
    const r = evaluateDdiRules(['RX-15', 'RX-11'])
    expect(r.highestRiskLevel).toBe('L3_CRITICAL_WARN')
    expect(r.warnings.some((w) => w.ruleId === 'P2-DDI-10')).toBe(true)
  })

  it('RX-02 + RX-03 → L3_CRITICAL_WARN（P2-DDI-11 重复 CCB）', () => {
    const r = evaluateDdiRules(['RX-02', 'RX-03'])
    expect(r.highestRiskLevel).toBe('L3_CRITICAL_WARN')
    expect(r.warnings.some((w) => w.ruleId === 'P2-DDI-11')).toBe(true)
  })

  it('SUP-08 + SUP-23 → DUP_WARN（P2-DUP-01）无需 ack', () => {
    const r = evaluateDdiRules(['SUP-08', 'SUP-23'])
    expect(r.blocked).toBe(false)
    expect(r.requiresAck).toBe(false)
    expect(r.highestRiskLevel).toBe('DUP_WARN')
    expect(r.warnings.some((w) => w.ruleId === 'P2-DUP-01')).toBe(true)
  })

  it('RX-11 + SUP-08 → L1_INFO_TIP（P2-TIP-03）无需 ack', () => {
    const r = evaluateDdiRules(['RX-11', 'SUP-08'])
    expect(r.blocked).toBe(false)
    expect(r.requiresAck).toBe(false)
    expect(r.warnings.some((w) => w.ruleId === 'P2-TIP-03')).toBe(true)
  })

  it('无冲突组合 → NONE，无 warning', () => {
    const r = evaluateDdiRules(['SUP-14'])
    expect(r.highestRiskLevel).toBe('NONE')
    expect(r.warnings).toHaveLength(0)
    expect(r.requiresAck).toBe(false)
    expect(r.pharmacistReviewRequired).toBe(false)
  })

  it('P2-DDI-13（华法林×VK2）在 SUP-33 未核验 VITAMIN_K2 前不触发', () => {
    const r = evaluateDdiRules(['SUP-33'], { externalMeds: ['WARFARIN'] })
    expect(r.warnings.some((w) => w.ruleId === 'P2-DDI-13')).toBe(false)
  })
})
