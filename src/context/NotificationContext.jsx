import { createContext, useCallback, useContext, useState } from "react";
import NotificationPopup from "../components/ui/NotificationPopup";

const NotificationContext = createContext(null);

/**
 * Popup global bergaya APK: showError, showSuccess, showWarning, showConfirm.
 */
export function NotificationProvider({ children }) {
  const [notif, setNotif] = useState(null);

  const tutup = useCallback(() => setNotif(null), []);

  const showNotification = useCallback((message, type = "error", title) => {
    setNotif({ message, type, title: title || undefined, onConfirm: null });
  }, []);

  const showError = useCallback(
    (message, title = "Gagal") => showNotification(message, "error", title),
    [showNotification],
  );
  const showSuccess = useCallback(
    (message, title = "Sukses") => showNotification(message, "success", title),
    [showNotification],
  );
  const showWarning = useCallback(
    (message, title = "Peringatan") => showNotification(message, "warning", title),
    [showNotification],
  );
  const showConfirm = useCallback((message, title = "Konfirmasi", onConfirm) => {
    setNotif({ message, type: "confirm", title, onConfirm });
  }, []);

  return (
    <NotificationContext.Provider
      value={{ showNotification, showError, showSuccess, showWarning, showConfirm, hideNotification: tutup }}
    >
      {children}
      <NotificationPopup
        message={notif?.message}
        title={notif?.title}
        type={notif?.type}
        onClose={tutup}
        onConfirm={notif?.onConfirm}
      />
    </NotificationContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useNotification = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotification harus dipakai di dalam NotificationProvider");
  return ctx;
};
