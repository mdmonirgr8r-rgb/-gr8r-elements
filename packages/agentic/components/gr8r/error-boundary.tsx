'use client';
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ErrorState } from '@/components/gr8r/empty-state';

export interface ErrorBoundaryProps {
  children: ReactNode;
  /** What broke, for example "The workflow". */ name?: string;
  /** Send it to your monitoring. */ onError?: (error: Error, info: ErrorInfo) => void;
  fallback?: (error: Error, reset: () => void) => ReactNode;
}
/** Keeps one broken part from taking the page with it. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError?.(error, info);
  }
  reset = () => this.setState({ error: null });
  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return this.props.fallback ? (
      this.props.fallback(error, this.reset)
    ) : (
      <ErrorState
        title={`${this.props.name ?? 'This part'} stopped working`}
        message="The rest of the page still works. Try it again, or reload the page."
        detail={error.message}
        onRetry={this.reset}
      />
    );
  }
}
