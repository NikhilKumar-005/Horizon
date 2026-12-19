import React from 'react';
import { Link } from 'react-router-dom';

interface RouteErrorBoundaryProps {
  children: React.ReactNode;
}

interface RouteErrorBoundaryState {
  hasError: boolean;
}

export class RouteErrorBoundary extends React.Component<
  RouteErrorBoundaryProps,
  RouteErrorBoundaryState
> {
  constructor(props: RouteErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): RouteErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: unknown): void {
    console.error('HORIZON route boundary caught render error:', error instanceof Error ? error.name : 'Error');
  }

  override render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        role="alert"
        className="min-h-screen bg-[#07090F] text-[#F3EEE6] flex items-center justify-center px-6 py-12"
      >
        <div className="max-w-[540px] w-full rounded-3xl border border-[rgba(235,107,58,0.35)] bg-[rgba(14,19,29,0.92)] p-7 sm:p-9 text-center">
          <p className="font-tech text-xs uppercase tracking-[0.16em] text-[#FF8552]">
            View Interrupted
          </p>
          <h1 className="font-editorial mt-2.5 text-3xl sm:text-4xl text-[#F3EEE6]">
            Something shifted unexpectedly.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#C5CDD8]">
            A view failed to load cleanly. Your session sandbox stays isolated to this browser tab —
            try reloading this route or returning safely to the overview.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[46px] rounded-full bg-[#F3EEE6] px-6 py-2 text-sm font-semibold text-[#07090F] hover:bg-[#FF8552] transition-colors"
            >
              Reload page
            </button>
            <Link
              to="/"
              onClick={() => this.setState({ hasError: false })}
              className="min-h-[46px] inline-flex items-center rounded-full border border-[rgba(243,238,230,0.22)] px-6 py-2 text-sm text-[#C5CDD8] no-underline hover:text-[#F3EEE6]"
            >
              Go to overview
            </Link>
          </div>
        </div>
      </div>
    );
  }
}
