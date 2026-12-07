"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { CheckIcon } from "./icons";

/* ConfirmationToast — navy pill that slides up above the action bar, then leaves on its own.
   Use with the hook:  const [toast, showToast] = useToast();  …  <ConfirmationToast toast={toast} /> */
export function useToast() {
  const [toast, setToast] = useState(null);
  const timers = useRef([]);
  const show = useCallback((message, duration = 3200) => {
    timers.current.forEach(clearTimeout);
    const id = Date.now();
    setToast({ id, message, visible: false });
    timers.current = [
      setTimeout(() => setToast(t => (t && t.id === id ? { ...t, visible: true } : t)), 20),
      setTimeout(() => setToast(t => (t && t.id === id ? { ...t, visible: false } : t)), duration),
      setTimeout(() => setToast(t => (t && t.id === id ? null : t)), duration + 350)
    ];
  }, []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return [toast, show];
}

export default function ConfirmationToast({ toast }) {
  return (
    <div className="toast-host" aria-live="polite">
      {toast && (
        <div key={toast.id} className={"toast ld-toast" + (toast.visible ? " is-in" : "")} role="status">
          <span className="toast-icon"><CheckIcon /></span>
          {toast.message}
        </div>
      )}
    </div>
  );
}
