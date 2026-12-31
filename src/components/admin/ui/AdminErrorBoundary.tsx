'use client'

import { Component, type ErrorInfo, type ReactNode } from 'react'

interface AdminErrorBoundaryProps {
  /** 供回報問題用的追蹤編號，可省略 */
  requestId?: string
  children: ReactNode
}

interface AdminErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

export class AdminErrorBoundary extends Component<
  AdminErrorBoundaryProps,
  AdminErrorBoundaryState
> {
  state: AdminErrorBoundaryState = {
    hasError: false,
    error: null,
  }

  static getDerivedStateFromError(error: Error): AdminErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if (process.env.NODE_ENV !== 'production') {
      console.error('[AdminErrorBoundary]', error, info)
    }
  }

  handleRetry = (): void => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    const { requestId, children } = this.props
    const { hasError, error } = this.state

    if (!hasError) return children

    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="rounded-full bg-red-50 p-4">
          <svg className="h-10 w-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
            />
          </svg>
        </div>
        <h1 className="text-lg font-semibold text-gray-900">頁面發生錯誤</h1>
        <p className="max-w-md text-sm text-gray-500">
          系統在渲染此頁面時遇到問題，請重試。若問題持續，請聯繫管理員並提供下方追蹤編號。
        </p>
        {requestId && (
          <code className="rounded bg-gray-100 px-3 py-1.5 text-xs text-gray-700">
            追蹤編號：{requestId}
          </code>
        )}
        {error?.message && (
          <details className="max-w-md text-left text-xs text-gray-400">
            <summary className="cursor-pointer">錯誤詳情</summary>
            <pre className="mt-2 overflow-auto whitespace-pre-wrap rounded bg-gray-50 p-2">
              {error.message}
            </pre>
          </details>
        )}
        <button
          type="button"
          onClick={this.handleRetry}
          className="rounded-lg bg-brand-navy px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-gold"
        >
          重試
        </button>
      </div>
    )
  }
}
