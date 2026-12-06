// Loading, error and empty messages. state: "loading" | "error" | "empty".
// With no message nothing is drawn.
export default function Status({ state, message }) {
  if (!message) {
    return null;
  }
  return (
    <p className="list-status" data-state={state} role="status">
      {message}
    </p>
  );
}

// Picks the right message for a list that was loaded with useApi().
export function listStatus({ loading, error, isEmpty, loadingText, errorText, emptyText }) {
  if (error) {
    return { state: "error", message: `${errorText} ${error.message}` };
  }
  if (loading) {
    return { state: "loading", message: loadingText };
  }
  if (isEmpty) {
    return { state: "empty", message: emptyText };
  }
  return { state: "", message: "" };
}
