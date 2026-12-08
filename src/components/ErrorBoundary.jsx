import React from 'react';

/**
 * Catches unexpected runtime rendering errors and displays a safe fallback UI
 * without exposing stack traces or configuration details.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('Application error caught by ErrorBoundary:', error?.message);
  }

  handleReload = () => {
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="auth-page">
          <div className="auth-card" style={{ textAlign: 'center' }}>
            <h1 className="auth-title">Something went wrong</h1>
            <p className="auth-subtitle" style={{ marginBottom: 22 }}>
              An unexpected display error occurred. Return to the homepage or
              reload to continue safely.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={this.handleReload}
            >
              Return to Home
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
