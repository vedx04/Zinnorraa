"use client";

import { Dialog } from "@/components/dialog";

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel: string;
  error: string | null;
  busy: boolean;
  onConfirm: () => void;
  onClose: () => void;
  alternative?: { label: string; onClick: () => void };
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  error,
  busy,
  onConfirm,
  onClose,
  alternative,
}: ConfirmDialogProps) {
  return (
    <Dialog
      label={title}
      onClose={busy ? () => {} : onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border"
    >
      <div className="p-5 sm:p-6">
        <h2 className="font-serif text-2xl font-medium">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{message}</p>
        {error && (
          <p role="alert" className="alert-error mt-4">
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          {alternative && (
            <button
              type="button"
              onClick={alternative.onClick}
              disabled={busy}
              className="btn btn-primary"
            >
              {alternative.label}
            </button>
          )}
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="btn btn-danger"
          >
            {busy ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
