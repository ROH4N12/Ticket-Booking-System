import { AlertTriangle } from 'lucide-react';
import { Component, type ReactNode } from 'react';
import { GlowBackground } from './GlowBackground';

export interface ErrorBoundaryProps {
  children: ReactNode;
  onReload?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  private handleReload = () => {
    if (this.props.onReload) {
      this.props.onReload();
      return;
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <GlowBackground />
        <div className="glass max-w-md rounded-2xl p-8 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-soldout/30 bg-soldout/15 text-soldout">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-semibold text-ivory">
            Something went wrong
          </h1>
          <p role="alert" className="mt-2 text-sm text-mist">
            An unexpected error stopped this page. Reload to try again.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="mt-6 rounded-full bg-brass px-5 py-2.5 text-sm font-semibold text-ink transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
          >
            Reload page
          </button>
        </div>
      </main>
    );
  }
}
