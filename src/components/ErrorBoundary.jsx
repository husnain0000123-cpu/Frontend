import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="grid min-h-dvh place-items-center p-6 text-center"><div><h1 className="text-xl font-bold">This page ran into a problem</h1><p className="mt-2 text-sm text-muted">Reload the page to continue.</p><button type="button" onClick={() => window.location.reload()} className="mt-6 h-11 rounded-lg bg-royal px-5 text-sm font-semibold text-white">Reload</button></div></div>
    );
  }
}
