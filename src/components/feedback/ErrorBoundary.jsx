import { AlertTriangle, RotateCcw } from "lucide-react";
import React from "react";
import Button from "../ui/Button";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(_error, _errorInfo) {
    // In production, send to telemetry service
    // Zero console.log in production code
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-surface-50 p-6">
          <div className="max-w-md w-full rounded-2xl bg-white p-8 border border-surface-200 shadow-sm text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 mb-4">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-bold text-surface-900">Something went wrong</h2>
            <p className="mt-2 text-xs text-surface-600">
              An unexpected error occurred in the ATS portal. Try refreshing the page.
            </p>
            <div className="mt-6 flex justify-center">
              <Button variant="primary" size="md" onClick={this.handleReset}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Reload Page
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
