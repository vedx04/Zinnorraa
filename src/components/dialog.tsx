"use client";

import { useEffect, useRef } from "react";

interface DialogProps {
  label: string;
  onClose: () => void;
  className?: string;
  children: React.ReactNode;
}

/** Modal built on <dialog>: focus trapping and Escape come from the browser. */
export function Dialog({ label, onClose, className, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // Only the backdrop targets the dialog element itself.
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className={`border-border bg-card p-0 text-foreground shadow-2xl backdrop:bg-[#1f1a16]/45 backdrop:backdrop-blur-[2px] ${className ?? ""}`}
    >
      {children}
    </dialog>
  );
}
