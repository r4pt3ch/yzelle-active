import { Component, type ReactNode } from 'react';

/** Shows a calm message instead of a blank screen if something unexpected breaks. Data is not touched. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-bg px-8 text-center text-ink">
        <p className="font-display text-2xl">Something went wrong</p>
        <p className="mt-2 text-sm text-muted">Your saved data is safe on this phone. Please go back to Home and try again.</p>
        <p className="mt-4 max-w-xs break-words text-xs text-muted">Details for the developer: {this.state.error.message}</p>
        <button
          onClick={() => {
            this.setState({ error: null });
            window.location.assign('/');
          }}
          className="mt-6 min-h-[48px] rounded-full bg-accent px-6 text-sm font-semibold uppercase tracking-[0.12em] text-on-accent"
        >
          Back to Home
        </button>
      </div>
    );
  }
}
