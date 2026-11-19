import { Loader2 } from "lucide-react";

/**
 * Centered or inline loading spinner
 * @param {Object} props
 * @param {string} [props.label]
 * @param {'sm' | 'md' | 'lg'} [props.size='md']
 */
export default function LoadingSpinner({ label = "Loading...", size = "md", className = "" }) {
  const sizes = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-10 h-10",
  };

  return (
    <div
      className={`flex flex-col items-center justify-center p-6 text-surface-500 gap-2 ${className}`}
    >
      <Loader2 className={`animate-spin text-brand-600 ${sizes[size] || sizes.md}`} />
      {label && <p className="text-xs font-medium text-surface-500">{label}</p>}
    </div>
  );
}
