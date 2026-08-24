import type { ReactNode } from 'react';

interface Props {
  title: string;
  loading: boolean;
  error: string;
  loadingText: string;
  onRetry: () => void;
  children: ReactNode;
}

// Shared loading/error/content shell for the side panels. Removes the
// copy-pasted loading and error markup the three panels used to each carry.
export default function Panel({ title, loading, error, loadingText, onRetry, children }: Props) {
  if (loading) {
    return (
      <section className="panel">
        <h2>{title}</h2>
        <div className="panel-loading">
          <div className="spinner" />
          <p>{loadingText}</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="panel">
        <h2>{title}</h2>
        <div className="panel-error">
          <p>⚠ {error}</p>
          <button onClick={onRetry}>Retry</button>
        </div>
      </section>
    );
  }

  return <section className="panel">{children}</section>;
}
