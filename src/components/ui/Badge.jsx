/**
 * Modern pill badge with optional dot indicator
 * @param {Object} props
 * @param {'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info'} [props.variant='neutral']
 * @param {'sm' | 'md'} [props.size='md']
 * @param {boolean} [props.dot=false]
 * @param {React.ReactNode} props.children
 */
export default function Badge({
  variant = "neutral",
  size = "md",
  dot = false,
  children,
  className = "",
  rounded = "md",
}) {
  const variants = {
    neutral: {
      badge: "bg-slate-100 text-slate-700 border border-slate-200/80",
      dot: "bg-slate-400",
    },
    brand: {
      badge: "bg-blue-50 text-blue-700 border border-blue-200/80 font-medium",
      dot: "bg-blue-600",
    },
    success: {
      badge: "bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-medium",
      dot: "bg-emerald-500",
    },
    warning: {
      badge: "bg-amber-50 text-amber-800 border border-amber-200/80 font-medium",
      dot: "bg-amber-500",
    },
    danger: {
      badge: "bg-rose-50 text-rose-700 border border-rose-200/80 font-medium",
      dot: "bg-rose-500",
    },
    info: {
      badge: "bg-sky-50 text-sky-700 border border-sky-200/80 font-medium",
      dot: "bg-sky-500",
    },
  };

  const current = variants[variant] || variants.neutral;

  const sizes = {
    sm: "px-2 py-0.5 text-[11px]",
    md: "px-2.5 py-1 text-xs",
  };

  const roundClasses = rounded === "full" ? "rounded-full" : "rounded-md";

  return (
    <span
      className={`inline-flex items-center gap-1.5 ${roundClasses} ${current.badge} ${sizes[size] || sizes.md} tracking-tight ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${current.dot} shrink-0`} />}
      {children}
    </span>
  );
}
