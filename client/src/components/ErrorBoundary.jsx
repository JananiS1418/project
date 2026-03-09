import { Component } from 'react';

export class ErrorBoundary extends Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('App error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
          <div className="max-w-md w-full p-6 rounded-xl bg-white border border-slate-200 shadow-lg">
            <h1 className="text-lg font-bold text-slate-800">Something went wrong</h1>
            <p className="mt-2 text-sm text-slate-600">
              The app hit an error. Try refreshing the page or logging out and back in.
            </p>
            <p className="mt-2 text-xs text-slate-400 font-mono">
              {this.state.error?.message || 'Unknown error'}
            </p>
            <button
              type="button"
              onClick={() => window.location.href = '/'}
              className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
            >
              Go to home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
