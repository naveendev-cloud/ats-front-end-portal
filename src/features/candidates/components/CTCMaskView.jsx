import { EyeOff, Lock } from "lucide-react";
import { useSelector } from "react-redux";
import { canViewCTC } from "../../../constants/permissions.constant";
import { selectCurrentRole } from "../../../store/slices/authSlice";

/**
 * Renders CTC or masked placeholder based on user's role (HR & Admin only)
 * @param {Object} props
 * @param {string|number|null} props.currentCtc
 * @param {string|number|null} props.expectedCtc
 * @param {string} [props.className]
 */
export default function CTCMaskView({ currentCtc, expectedCtc, className = "" }) {
  const role = useSelector(selectCurrentRole);
  const isAuthorized = canViewCTC(role);

  if (!isAuthorized) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-100 text-surface-500 text-xs font-medium border border-surface-200 select-none ${className}`}
        title="Compensation details are restricted to HR and Admin"
      >
        <Lock className="w-3.5 h-3.5 text-surface-400" />
        <span>Confidential (Masked)</span>
      </div>
    );
  }

  const formatAmount = (val) => {
    if (val === null || val === undefined || val === "") return "Not Specified";
    if (typeof val === "number") return `INR ${val.toLocaleString()}`;
    return val;
  };

  return (
    <div className={`flex flex-col gap-1 text-xs text-surface-800 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-surface-500 font-medium">Current CTC:</span>
        <span className="font-semibold">{formatAmount(currentCtc)}</span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-surface-500 font-medium">Expected CTC:</span>
        <span className="font-semibold text-brand-700">{formatAmount(expectedCtc)}</span>
      </div>
    </div>
  );
}
