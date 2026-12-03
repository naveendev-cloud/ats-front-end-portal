"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

/**
 * Standard resource ID pill (label | monospace ID | copy icon) with instant copy feedback.
 * @param {Object} props
 * @param {string} props.id
 * @param {string} [props.label]
 * @param {string} [props.className]
 */
export default function CopyIdBadge({ id, label = "ID", className = "" }) {
  const [copied, setCopied] = useState(false);

  if (!id) return null;

  const handleCopy = (e) => {
    e.stopPropagation();
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(String(id));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={copied ? "Copied to clipboard" : `Copy ${label}: ${id}`}
      aria-label={`Copy ${label} ${id}`}
      className={`group/copy inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] leading-tight transition-colors cursor-pointer max-w-full ${
        copied
          ? "bg-emerald-50 border-emerald-200 text-emerald-700"
          : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300"
      } ${className}`}
    >
      <span className="font-sans text-[10px] font-semibold text-slate-400 select-none shrink-0">
        {label}
      </span>
      <span className="h-2.5 w-px bg-slate-200 shrink-0" />
      <span className="font-mono font-medium truncate select-all">{id}</span>
      <span className="pl-0.5 shrink-0 inline-flex items-center">
        {copied ? (
          <Check className="w-3 h-3 text-emerald-600" />
        ) : (
          <Copy className="w-3 h-3 text-slate-400 group-hover/copy:text-slate-700 transition-colors" />
        )}
      </span>
    </button>
  );
}
