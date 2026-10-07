"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, RefreshCw, X } from "lucide-react";
import { checkBackendHealth } from "@/lib/api";
import {
  BACKEND_ERROR_EVENT,
  type BackendErrorDetail,
  DEFAULT_BACKEND_ERROR_MESSAGE,
  formatBackendErrorMessage,
} from "@/lib/api/backend-error";

const POLL_INTERVAL_MS = 20000;

/**
 * Global warning banner shown when the backend is unreachable or any
 * backend/code related error occurs. Polls the health endpoint and also
 * listens for "backend-error" window events dispatched by the API layer.
 */
export default function BackendStatusBanner() {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState(DEFAULT_BACKEND_ERROR_MESSAGE);
  const [checking, setChecking] = useState(false);
  const dismissedRef = useRef(false);

  const show = useCallback((msg?: string) => {
    dismissedRef.current = false;
    setMessage(msg || DEFAULT_BACKEND_ERROR_MESSAGE);
    setVisible(true);
  }, []);

  const hide = useCallback(() => {
    setVisible(false);
  }, []);

  const runHealthCheck = useCallback(async () => {
    setChecking(true);
    try {
      const ok = await checkBackendHealth();
      if (ok) {
        dismissedRef.current = false;
        hide();
      } else if (!dismissedRef.current) {
        show();
      }
    } finally {
      setChecking(false);
    }
  }, [hide, show]);

  useEffect(() => {
    const onBackendError = (e: Event) => {
      const detail = (e as CustomEvent<BackendErrorDetail>).detail;
      show(formatBackendErrorMessage(detail));
    };

    window.addEventListener(BACKEND_ERROR_EVENT, onBackendError);
    const initialCheck = setTimeout(runHealthCheck, 0);
    const interval = setInterval(runHealthCheck, POLL_INTERVAL_MS);

    return () => {
      window.removeEventListener(BACKEND_ERROR_EVENT, onBackendError);
      clearTimeout(initialCheck);
      clearInterval(interval);
    };
  }, [runHealthCheck, show]);

  const handleDismiss = () => {
    dismissedRef.current = true;
    hide();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="alert"
          aria-live="assertive"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="relative z-[60] overflow-hidden bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 text-white shadow-sm"
        >
          <div className="container mx-auto flex items-center justify-center gap-2.5 px-4 py-2.5 sm:gap-3">
            <AlertTriangle className="h-4 w-4 shrink-0 animate-pulse" />
            <p className="min-w-0 flex-1 truncate text-center text-xs font-semibold sm:text-sm">
              {message}
            </p>
            <button
              type="button"
              onClick={runHealthCheck}
              disabled={checking}
              className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold text-white backdrop-blur transition-all duration-200 hover:bg-white/30 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${checking ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Check again</span>
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss warning"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20 text-white transition-all duration-200 hover:bg-white/30"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
