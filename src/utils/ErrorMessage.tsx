interface ErrorMessageProps {
  message: string;
  onRetry: () => void;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, onRetry }) => {
  return (
    <div className="error-message" role="alert">
      <h2>Oops! Something went wrong.</h2>
      <p>{message}</p>
      <p>Please check your Internet connection.</p>
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
};

export default ErrorMessage;
