import React from 'react';
import { RefreshCw, X } from 'lucide-react';
import { isChunkLoadError } from '../engine/lazyWithRetry';

export interface ErrorBoundaryProps {
  children: React.ReactNode;
  variant?: 'app' | 'panel' | 'modal';
  label?: string;
  resetKey?: string | number | boolean;
  onDismiss?: () => void;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Prevents uncaught render or lazy-chunk errors from unmounting the entire React tree
 * into a blank green body background.
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      error: error instanceof Error ? error : new Error(String(error ?? 'Unexpected error')),
    };
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  private handleReload = (): void => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  private handleReset = (): void => {
    this.setState({ error: null });
  };

  private handleDismiss = (): void => {
    this.setState({ error: null });
    this.props.onDismiss?.();
  };

  render(): React.ReactNode {
    const { error } = this.state;
    if (!error) return this.props.children;

    const { variant = 'app', label, onDismiss } = this.props;
    const isStaleChunk = isChunkLoadError(error);
    const title = isStaleChunk
      ? 'A fresh edition is ready'
      : label
        ? `Could not open ${label}`
        : 'Something interrupted this view';
    const description = isStaleChunk
      ? 'The page was updated while this tab was open. Reload to pick up the latest version cleanly.'
      : 'Reload the page to restore everything smoothly, or try reopening this section.';

    if (variant === 'modal') {
      return (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="rr-modal-err-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060908]/78 p-4 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-md rounded-2xl border border-[#C89B54]/35 bg-[#16120F] p-6 text-[#F5EFE0] shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
            {onDismiss && (
              <button
                type="button"
                onClick={this.handleDismiss}
                aria-label="Close"
                className="absolute right-4 top-4 rounded-lg p-1.5 text-[#A99F8D] transition-colors hover:bg-[#C89B54]/12 hover:text-[#FAF5E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#CFA962]">
              Riffleroller
            </p>
            <h2
              id="rr-modal-err-title"
              className="mt-1.5 pr-6 font-display text-xl font-semibold text-[#FAF5E8]"
            >
              {title}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#C6BCAE]">{description}</p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF62]/60 bg-[#C89B54]/20 px-3.5 py-2 text-xs font-medium text-[#FAF5E8] transition-colors hover:bg-[#C89B54]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reload Page</span>
              </button>
              <button
                type="button"
                onClick={onDismiss ? this.handleDismiss : this.handleReset}
                className="inline-flex items-center rounded-lg border border-[#C89B54]/25 px-3.5 py-2 text-xs font-medium text-[#D6CBB8] transition-colors hover:border-[#C89B54]/50 hover:text-[#FAF5E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
              >
                {onDismiss ? 'Close' : 'Try Again'}
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (variant === 'panel') {
      return (
        <div
          role="alert"
          className="flex min-h-[52vh] flex-col items-center justify-center px-6 py-14 text-center text-[#F5EFE0]"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#C89B54]/30 bg-[#15110E]/95 p-7 shadow-[0_18px_48px_rgba(0,0,0,0.48)]">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#CFA962]">
              Riffleroller
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-[#FAF5E8]">{title}</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#C6BCAE]">{description}</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF62]/60 bg-[#C89B54]/20 px-4 py-2 text-xs font-medium text-[#FAF5E8] transition-colors hover:bg-[#C89B54]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reload Page</span>
              </button>
              <button
                type="button"
                onClick={this.handleReset}
                className="inline-flex items-center rounded-lg border border-[#C89B54]/25 px-4 py-2 text-xs font-medium text-[#D6CBB8] transition-colors hover:border-[#C89B54]/50 hover:text-[#FAF5E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <main
        role="alert"
        className="flex min-h-screen flex-col items-center justify-center bg-[radial-gradient(ellipse_at_50%_40%,#1F1914_0%,#110E0B_65%,#080706_100%)] px-6 py-12 text-center text-[#F5EFE0]"
      >
        <div className="w-full max-w-md rounded-2xl border border-[#C89B54]/32 bg-[#16120F]/95 p-8 shadow-[0_24px_60px_rgba(0,0,0,0.62)]">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#CFA962]">
            Riffleroller
          </p>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#FAF5E8]">
            {title}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#C6BCAE]">{description}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 rounded-lg border border-[#D4AF62]/65 bg-[#C89B54]/22 px-4 py-2.5 text-xs font-medium text-[#FAF5E8] transition-colors hover:bg-[#C89B54]/32 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reload Riffleroller</span>
            </button>
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center rounded-lg border border-[#C89B54]/28 px-4 py-2.5 text-xs font-medium text-[#D6CBB8] transition-colors hover:border-[#C89B54]/55 hover:text-[#FAF5E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72]"
            >
              Try Again
            </button>
          </div>
        </div>
      </main>
    );
  }
}
