/**
 * Badge and tag component matching Suffescom ATS UI Designs
 * @param {Object} props
 * @param {'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info'} [props.variant='neutral']
 * @param {'sm' | 'md'} [props.size='md']
 * @param {React.ReactNode} props.children
 */
export default function Badge({
  variant = "neutral",
  size = "md",
  children,
  className = "",
  rounded = "md",
}) {
  const variants = {
    neutral: "bg-surface-100 text-surface-600",
    brand: "bg-brand-100 text-brand font-semibold",
    success: "bg-emerald-50 text-emerald-700 font-medium",
    warning: "bg-amber-50 text-amber-700 font-medium",
    danger: "bg-rose-50 text-rose-700 font-medium",
    info: "bg-blue-50 text-blue-700 font-medium",
  };

  const sizes = {
    sm: "px-2 py-0.5 text-[11px]",
    md: "px-2.5 py-1 text-xs",
  };

  const roundClasses = rounded === "full" ? "rounded-full" : "rounded-md";

  return (
    <span
      className={`inline-flex items-center ${roundClasses} ${variants[variant] || variants.neutral} ${sizes[size] || sizes.md} ${className}`}
    >
      {children}
    </span>
  );
}
