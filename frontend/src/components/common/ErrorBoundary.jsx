import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary caught error]:', error, errorInfo);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-error/15 text-error flex items-center justify-center border border-error/30">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div className="max-w-md space-y-2">
            <h2 className="text-xl font-bold text-on-surface">Something went wrong</h2>
            <p className="text-xs font-mono text-on-surface-variant">
              An unexpected error occurred while rendering this section:
            </p>
            <p className="text-xs font-mono text-error/90 bg-surface-container-high p-3 rounded-lg border border-outline/10 text-left overflow-x-auto">
              {this.state.error?.message || 'Unknown runtime exception'}
            </p>
          </div>
          <Button variant="primary" icon={RefreshCw} onClick={this.handleReload}>
            Reload Page
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
