import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UI ErrorBoundary caught an error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-nazzel-bg flex items-center justify-center p-6">
          <div className="nazzel-card max-w-md w-full p-8 text-center">
            <h1 className="text-xl font-bold text-nazzel-text">حدث خطأ غير متوقع</h1>
            <p className="mt-2 text-sm leading-relaxed text-nazzel-muted">
              يرجى إعادة تحميل الصفحة للمتابعة.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-[10px] bg-nazzel-green px-6 py-2.5 text-sm font-semibold text-nazzel-on-primary transition-colors hover:bg-nazzel-green-hover cursor-pointer"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
