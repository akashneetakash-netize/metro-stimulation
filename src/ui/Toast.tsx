import React, { useEffect } from 'react';
import { useSimStore } from '../store/useSimStore';

export const Toast: React.FC = () => {
  const toastMessage = useSimStore(s => s.toastMessage);
  const clearToast = useSimStore(s => s.clearToast);

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        clearToast();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage, clearToast]);

  if (!toastMessage) return null;

  return (
    <div
      id="toast"
      className="toast"
      dangerouslySetInnerHTML={{ __html: toastMessage }}
    />
  );
};
