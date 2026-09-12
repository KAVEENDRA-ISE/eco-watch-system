import React from 'react';
import { AlertTriangle, RefreshCcw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error(
      'Eco-Watch UI Module Crashed:',
      error,
      errorInfo
    );
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="glass-panel flex min-h-[16rem] flex-col items-center justify-center border-2 border-dashed border-red-200 bg-red-50/50 p-6 text-center"
        >
          <AlertTriangle
            className="mb-3 h-8 w-8 text-red-500"
            aria-hidden="true"
          />

          <h3 className="text-sm font-bold uppercase tracking-wider text-red-800">
            Module Failure
          </h3>

          <p className="mb-4 mt-1 max-w-xs text-xs leading-relaxed text-red-600">
            {this.props.fallbackMessage ||
              'This dashboard module could not be displayed.'}
          </p>

          <button
            type="button"
            onClick={this.handleReset}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2"
          >
            <RefreshCcw
              className="h-3 w-3"
              aria-hidden="true"
            />

            <span>RELOAD MODULE</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;