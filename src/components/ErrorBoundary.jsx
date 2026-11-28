import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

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
    console.error("System Crash:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          background: '#000',
          color: '#ff3e3e',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'monospace',
          padding: '2rem',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Cyber Scanline */}
          <div style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'linear-gradient(to bottom, rgba(255,62,62,0.03) 50%, rgba(0,0,0,0.1) 50%)',
            backgroundSize: '100% 4px',
            pointerEvents: 'none'
          }} />

          <AlertTriangle size={64} style={{ marginBottom: '1.5rem', filter: 'drop-shadow(0 0 10px #ff3e3e)' }} />
          
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: '0 0 0.5rem 0', fontFamily: 'Rajdhani, sans-serif', letterSpacing: '2px' }}>
            CRITICAL_SYSTEM_EXCEPTION
          </h1>
          <p style={{ color: '#888', fontSize: '0.9rem', maxWidth: '600px', marginBottom: '2rem', lineHeight: '1.6' }}>
            The application has encountered a fatal memory access violation or rendering exception. Diagnostic logs have been broadcast to the core console.
          </p>

          <div style={{
            background: 'rgba(255, 62, 62, 0.05)',
            border: '1px solid rgba(255, 62, 62, 0.2)',
            padding: '1.5rem',
            borderRadius: '8px',
            maxWidth: '800px',
            width: '100%',
            textAlign: 'left',
            marginBottom: '2rem',
            overflowX: 'auto',
            fontSize: '0.8rem',
            whiteSpace: 'pre-wrap',
            color: '#ff8888',
            maxHeight: '300px'
          }}>
            <strong>DIAGNOSTIC_LOG:</strong>
            <br />
            {this.state.error?.toString()}
            <br /><br />
            <strong>STACK_TRACE:</strong>
            <br />
            {this.state.errorInfo?.componentStack}
          </div>

          <button 
            onClick={this.handleReload}
            style={{
              background: '#ff3e3e',
              color: '#000',
              border: 'none',
              padding: '0.8rem 1.8rem',
              borderRadius: '4px',
              fontWeight: 800,
              fontSize: '0.9rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              boxShadow: '0 0 15px rgba(255, 62, 62, 0.4)',
              transition: 'all 0.2s'
            }}
          >
            <RefreshCw size={16} /> REBOOT MODULE
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
