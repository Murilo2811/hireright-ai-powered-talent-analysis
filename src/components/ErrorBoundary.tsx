
import React, { ReactNode, ErrorInfo } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * Global Error Boundary to catch unexpected UI crashes and provide a recovery path.
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  // Explicitly declare props for TypeScript compatibility in certain environments
  declare props: ErrorBoundaryProps;

  public state: ErrorBoundaryState = {
    hasError: false,
    error: null
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black text-red-500 font-mono flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-zinc-950 border border-red-900/50 rounded-lg p-6 shadow-2xl">
            <h1 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <span className="text-red-500">⚠️</span> Application Error
            </h1>
            <div className="bg-zinc-900/50 p-4 rounded-md border border-red-900/20 overflow-auto max-h-64 mb-6">
              <code className="text-sm text-red-400 whitespace-pre-wrap font-mono">
                {this.state.error?.toString() || 'Unknown Error'}
              </code>
            </div>
            <button 
              onClick={() => window.location.reload()} 
              className="px-4 py-2 bg-white text-black font-bold rounded hover:bg-zinc-200 transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
