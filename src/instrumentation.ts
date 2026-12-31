// 进程级兜底（01 §七）：捕获未处理异常/拒绝，记录日志而非静默崩溃
// Next.js instrumentation hook — 在 server 启动时注册一次
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    process.on('unhandledRejection', (reason) => {
      console.error('[unhandledRejection]', reason instanceof Error ? reason.stack : reason)
    })
    process.on('uncaughtException', (err) => {
      console.error('[uncaughtException]', err.stack || err.message)
    })
  }
}
