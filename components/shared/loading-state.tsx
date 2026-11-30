interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Loading financial records...' }: LoadingStateProps) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <p>{message}</p>
    </div>
  );
}