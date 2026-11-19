import { Inbox } from "lucide-react";
import Button from "../ui/Button";

/**
 * Empty state placeholder
 * @param {Object} props
 * @param {string} props.title
 * @param {string} [props.description]
 * @param {string} [props.actionLabel]
 * @param {Function} [props.onAction]
 * @param {React.ReactNode} [props.icon]
 */
export default function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center p-8 text-center rounded-xl border border-dashed border-surface-300 bg-surface-50 ${className}`}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-100 text-surface-400 mb-3">
        {icon || <Inbox className="h-6 w-6" />}
      </div>
      <h3 className="text-sm font-semibold text-surface-800">{title}</h3>
      {description && <p className="mt-1 text-xs text-surface-500 max-w-sm">{description}</p>}
      {actionLabel && onAction && (
        <div className="mt-4">
          <Button size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
