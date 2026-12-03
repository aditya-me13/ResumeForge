import { Component, type ComponentType, type ErrorInfo, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  /** Rendered instead of the children after a crash; `onRetry` renders the children again. */
  fallback: ComponentType<{ error: Error; onRetry: () => void }>
  children: ReactNode
}

interface ErrorBoundaryState {
  error: Error | undefined
}

/** Catches rendering errors below it so one broken view never blanks the whole app. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { error: undefined }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error: error instanceof Error ? error : new Error(String(error)) }
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    // Stays in the browser console only; nothing is sent anywhere.
    console.error('ResumeForge view crashed', error, info.componentStack)
  }

  reset = () => this.setState({ error: undefined })

  override render() {
    const { error } = this.state
    const Fallback = this.props.fallback
    return error ? <Fallback error={error} onRetry={this.reset} /> : this.props.children
  }
}
