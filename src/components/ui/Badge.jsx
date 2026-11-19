/**
 * Status and tag Badge component
 * @param {Object} props
 * @param {'neutral' | 'brand' | 'success' | 'warning' | 'danger'} [props.variant='neutral']
 * @param {'sm' | 'md'} [props.size='md']
 * @param {React.ReactNode} props.children
 */
export default function Badge({ variant = "neutral", size = "md", children, className = "" }) {
  const variants = {
    neutral: "bg-surface-100 text-surface-700 border-surface-200",
    brand: "bg-brand-50 text-brand-700 border-brand-200",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warning: "bg-amber-50 text-amber-700 border-amber-200",
    danger: "bg-rose-50 text-rose-700 border-rose-200",
  };

  const sizes = {
    sm: "px-2 py-0.5 text-xs font-medium",
    md: "px-2.5 py-1 text-xs font-medium",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border ${variants[variant] || variants.neutral} ${sizes[size] || sizes.md} ${className}`}
    >
      {children}
    </span>
  );
}
