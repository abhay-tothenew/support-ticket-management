export default function ErrorMessage({ title = 'Something went wrong', message, details }) {
  return (
    <div className="state-message state-message--error" role="alert">
      <h3>{title}</h3>
      {message ? <p>{message}</p> : null}
      {details && Object.keys(details).length > 0 ? (
        <ul className="error-details">
          {Object.entries(details).map(([field, detail]) => (
            <li key={field}>
              <strong>{field}:</strong> {detail}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
