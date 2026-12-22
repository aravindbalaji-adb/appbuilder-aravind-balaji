import React, { useEffect, useState } from "react";
import { CloseIcon } from "../../icons/Icon";

let notify = null;

export const toast = {
  success: (message, position = "top-right") => {
    notify?.({ message, variant: "success", position });
  },

  danger: (message, position = "top-right") => {
    notify?.({ message, variant: "danger", position });
  },
};

export function ToastProvider() {
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    notify = setNotification;

    return () => {
      notify = null;
    };
  }, []);

  useEffect(() => {
    if (!notification) return undefined;

    const timer = setTimeout(() => {
      setNotification(null);
    }, 4000);

    return () => clearTimeout(timer);
  }, [notification]);

  if (!notification) return null;

  return (
    <div className={`toast-container toast-${notification.position}`}>
      <div
        className={`toast toast-${notification.variant}`}
        role={notification.variant === "danger" ? "alert" : "status"}
      >
        <span className="toast-message">{notification.message}</span>

        <button
          type="button"
          className="toast-close"
          onClick={() => setNotification(null)}
          aria-label="Dismiss notification"
        >
          <CloseIcon size={18} />
        </button>
      </div>
    </div>
  );
}
