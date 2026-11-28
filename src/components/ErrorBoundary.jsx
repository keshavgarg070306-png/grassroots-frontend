import React from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error("Application Error:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          background: 'var(--color-paper-1, #0a0b0e)',
          color: 'var(--color-ink, #f0f2f5)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem',
          textAlign: 'center',
          fontFamily: 'var(--font-sans, "Albert Sans", sans-serif)'
        }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '4px',
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1.5rem',
            color: '#ef4444'
          }}>
            <AlertTriangle size={32} />
          </div>
          
          <h1 style={{
            fontSize: '2.5rem',
            fontWeight: 800,
            margin: '0 0 0.5rem 0',
            fontFamily: 'var(--font-heading, "Saira Condensed", sans-serif)',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: 'var(--color-ink, #ffffff)'
          }}>
            Application Error
          </h1>
          <p style={{
            color: 'var(--color-ink-muted, #8b92a5)',
            fontSize: '0.95rem',
            maxWidth: '540px',
            marginBottom: '2rem',
            lineHeight: 1.6
          }}>
            Grassroots Radar encountered an unexpected interface error. Reloading will refresh application state.
          </p>

          <div style={{
            background: 'var(--color-paper-2, #12141a)',
            border: '1px solid var(--color-rule, #262a36)',
            padding: '1.25rem',
            borderRadius: '4px',
            maxWidth: '720px',
            width: '100%',
            textAlign: 'left',
            marginBottom: '2rem',
            overflowX: 'auto',
            fontSize: '0.8rem',
            whiteSpace: 'pre-wrap',
            color: 'var(--color-ink-muted, #a0a6b8)',
            fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)',
            maxHeight: '260px'
          }}>
            <strong style={{ color: '#ef4444' }}>Error:</strong> {this.state.error?.toString()}
            {this.state.errorInfo?.componentStack && (
              <>
                <br /><br />
                <strong style={{ color: 'var(--color-ink, #fff)' }}>Stack Trace:</strong>
                <br />
                {this.state.errorInfo.componentStack}
              </>
            )}
          </div>

          <button 
            onClick={this.handleReload}
            style={{
              background: 'var(--color-accent, oklch(88% 0.200 120))',
              color: 'var(--color-ink-inverted, #0a0b0e)',
              border: 'none',
              padding: '0.75rem 1.75rem',
              borderRadius: '4px',
              fontFamily: 'var(--font-heading, "Saira Condensed", sans-serif)',
              fontWeight: 800,
              fontSize: '1rem',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <RotateCw size={16} />
            <span>Reload Application</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
