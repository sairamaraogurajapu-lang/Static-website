const ErrorMessage = ({ message }) => {
  if (!message) return null;
  return (
    <div className="error-box">
      <span className="error-icon">⚠️</span> {message}
    </div>
  );
};

export default ErrorMessage;