import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface-app text-content-muted font-sans p-8">
          <div className="max-w-2xl mx-auto bg-surface-panel border border-red-500/50 rounded-xl p-6">
            <h1 className="text-xl font-bold text-red-400 mb-4">Something went wrong.</h1>
            <div className="bg-surface-app p-4 rounded overflow-auto font-mono text-sm text-red-300/80">
              {this.state.error?.toString()}
              <br />
              <br />
              {this.state.error?.stack}
            </div>
            <button 
              onClick={() => window.location.reload()}
              className="mt-6 px-4 py-2 bg-surface-panel hover:bg-slate-300 dark:hover:bg-slate-700 text-content-main rounded transition-colors"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
