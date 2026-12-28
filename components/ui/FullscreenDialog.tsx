"use client";

import { useEffect, useRef, type ReactNode } from "react";

type FullscreenDialogProps = {
  label: string;
  onClose: () => void;
  toolbar: ReactNode;
  children: ReactNode;
};

/**
 * Render it only while open. The browser keeps the focus inside, closes it on Escape,
 * and gives the focus back to the button that opened it.
 */
const FullscreenDialog = ({ label, onClose, toolbar, children }: FullscreenDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      onClose={onClose}
      className="fixed inset-0 m-0 flex h-full max-h-none w-full max-w-none flex-col bg-white dark:bg-slate-900 p-0"
    >
      <div className="flex items-center justify-between gap-2 border-b border-gray-200 dark:border-white/10 bg-white dark:bg-slate-900 p-4">
        {toolbar}
        <button
          type="button"
          title="Exit Fullscreen (Esc)"
          aria-label="Exit Fullscreen"
          onClick={() => dialogRef.current?.close()}
          className="rounded-full border border-gray-200 dark:border-white/20 bg-white dark:bg-black/40 px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-slate-200 transition hover:border-emerald-500 hover:bg-emerald-50 dark:hover:border-emerald-300 dark:hover:bg-emerald-500/20 hover:text-emerald-700 dark:hover:text-white shadow-sm dark:shadow-none whitespace-nowrap"
        >
          ✕ Exit
        </button>
      </div>
      {children}
    </dialog>
  );
};

export default FullscreenDialog;
