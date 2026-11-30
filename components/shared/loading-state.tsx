interface LoadingStateProps {
  message?: string;
  fullScreen?: boolean;
}

export function LoadingState({
  message = 'Loading...',
  fullScreen = false,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={fullScreen ? 'pt-loading-state is-fullscreen' : 'pt-loading-state'}
    >
      <div className="pt-loader" aria-hidden="true" />
      {message && <p className="pt-loading-message">{message}</p>}
    </div>
  );
}