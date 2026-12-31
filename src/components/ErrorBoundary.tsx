import React, { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Neon Nest caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      if (friendly.includes('Quota exceeded')) {
        friendly = 'Daily database quota has been reached. Quota resets automatically at midnight Pacific.';
      } else if (friendly.startsWith('{') && friendly.includes('operationType')) {
        friendly = 'Could not complete that request due to permissions or connection state.';
      }
      return (
        <div className="min-h-screen bg-[#080B1A] text-[#F8FAFC] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#151C35] border border-white/10 p-6 text-center space-y-4">
            <h1 className="text-xl font-display font-bold">Something went wrong</h1>
            <p className="text-sm text-[#AAB4CC] leading-relaxed">{friendly}</p>
            <button
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#A855F7] transition-colors cursor-pointer"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
