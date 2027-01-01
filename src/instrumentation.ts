// FIX_04 §4.2：启动期 env Fail-Fast 校验挂载点
// Next.js 服务端启动时（nodejs runtime）加载 env.ts，触发 Zod 强校验
// 缺失 JWT_SECRET / 残留单一管理员密码 → 进程启动即抛错，拒绝带病上线
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('@/lib/env')
  }
}
