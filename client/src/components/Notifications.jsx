import { useEffect, useRef, useState } from "react";

/*
 * The bell in the header. The list is still a sample (the brief has no
 * notifications resource); dismissals are remembered in this browser.
 */
const STORAGE_KEY = "study-flow-dismissed-notifications";

const NOTIFICATIONS = [
  { id: "physics-lab-report", title: "Physics II lab report", message: "Assignment due today." },
  { id: "microeconomics-quiz", title: "Microeconomics quiz", message: "Quiz due Friday." },
  { id: "calculus-problem-set", title: "Calculus II problem set", message: "Problem set due Monday." },
];

function readDismissed() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export default function Notifications() {
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(readDismissed);
  const control = useRef(null);

  // Close with a click outside or with Escape.
  useEffect(() => {
    const closeOutside = (event) => {
      if (control.current && !control.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event) => event.key === "Escape" && setOpen(false);
    document.addEventListener("click", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("click", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const unread = NOTIFICATIONS.filter((notification) => !dismissed.includes(notification.id));

  function dismiss(id) {
    const next = [...dismissed, id];
    setDismissed(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage unavailable: the dismissal still applies until the page closes.
    }
  }

  return (
    <div className="notification-control" ref={control}>
      <button
        type="button"
        className="alert-row"
        aria-label={`Notifications, ${unread.length} unread`}
        aria-expanded={open}
        aria-controls="notifications-panel"
        onClick={() => setOpen((current) => !current)}
      >
        <i className="fa-regular fa-bell" aria-hidden="true"></i>
        {unread.length > 0 && (
          <span className="red-circle-alert" aria-hidden="true">
            {unread.length}
          </span>
        )}
      </button>
      {open && (
        <section className="notification-popover" id="notifications-panel" aria-label="Notifications">
          <h2>Notifications</h2>
          <ul className="notification-list">
            {unread.map((notification) => (
              <li className="notification-item" key={notification.id}>
                <div>
                  <strong>{notification.title}</strong>
                  <p>{notification.message}</p>
                </div>
                <button
                  className="notification-dismiss"
                  type="button"
                  aria-label={`Dismiss ${notification.title} notification`}
                  onClick={() => dismiss(notification.id)}
                >
                  ×
                </button>
              </li>
            ))}
            {unread.length === 0 && <p className="notification-empty">You’re all caught up.</p>}
          </ul>
        </section>
      )}
    </div>
  );
}
