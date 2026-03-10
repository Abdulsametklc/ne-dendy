import React from "react";

interface ErrorFallbackProps {
  error: Error;
  resetError: () => void;
}

export function ErrorFallback({ error, resetError }: ErrorFallbackProps) {
  return (
    <div className="error-fallback">
      <div className="error-content">
        <h2>Bir Hata Oluştu</h2>
        <p className="error-message">{error?.message || "Bilinmeyen hata"}</p>
        <details style={{ marginTop: "1rem", whiteSpace: "pre-wrap", fontSize: "0.85rem" }}>
          <summary>Teknik Detaylar</summary>
          <code>{error?.stack}</code>
        </details>
        <button onClick={resetError} className="btn btn-primary" style={{ marginTop: "1.5rem" }}>
          Yeniden Dene
        </button>
      </div>
    </div>
  );
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ComponentType<ErrorFallbackProps> },
  { error: Error | null }
> {
  constructor(props: any) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);
  }

  resetError = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      const Fallback = this.props.fallback || ErrorFallback;
      return <Fallback error={this.state.error} resetError={this.resetError} />;
    }

    return this.props.children;
  }
}
