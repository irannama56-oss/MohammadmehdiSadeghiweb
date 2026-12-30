import { useEffect, useState } from "react";

export default function ConfirmDialog({
  title,
  message,
  confirmLabel = "delete()",
  requireText = "",
  busy = false,
  onCancel,
  onConfirm,
}) {
  const [typed, setTyped] = useState("");
  const required = String(requireText || "").trim();
  const locked = Boolean(required) && typed.trim().toUpperCase() !== required.toUpperCase();

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !busy) onCancel?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onCancel]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-[2px] px-4"
      role="alertdialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="absolute inset-0"
        onClick={() => {
          if (!busy) onCancel?.();
        }}
      />
      <div className="relative z-10 w-full max-w-sm rounded-lg border border-[#314158] bg-[#0F172B] shadow-2xl overflow-hidden">
        <div className="h-10 flex items-center justify-between px-4 bg-[#081224] border-b border-[#1E293B]">
          <p className="text-[11px] text-[#FF6B6B] font-medium">confirm.sh</p>
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            aria-label="Close confirmation"
            className="text-[#68768C] hover:text-white text-[14px] leading-none cursor-pointer disabled:opacity-40"
          >
            ×
          </button>
        </div>
        <div className="p-5 flex flex-col gap-4">
          <div>
            <p className="text-white text-[14px] font-medium">{title}</p>
            <p className="text-[#90A1B9] text-[12px] mt-1.5 leading-6">
              {message}
            </p>
          </div>

          {required && (
            <label className="flex flex-col gap-1.5">
              <span className="text-[10px] text-[#68768C]">
                Type <span className="text-[#FF6B6B] font-bold">{required}</span> to confirm:
              </span>
              <input
                type="text"
                autoFocus
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder={required}
                className="w-full bg-[#020618] py-2 px-3 rounded-md border border-[#314158] text-[12px] text-white outline-none focus:border-[#FF6B6B]"
              />
            </label>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={onCancel}
              className="flex-1 text-[12px] py-2 rounded-md border border-[#314158] text-[#90A1B9] hover:border-[#90A1B9] hover:text-white duration-150 cursor-pointer disabled:opacity-40"
            >
              cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy || locked}
              className="flex-1 text-[12px] py-2 rounded-md border border-[#FF6B6B] bg-[#FF6B6B14] text-[#FF6B6B] hover:bg-[#FF6B6B28] duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {busy ? "deleting..." : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
