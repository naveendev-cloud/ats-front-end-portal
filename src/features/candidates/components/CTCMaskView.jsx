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
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-slate-500 text-xs font-medium border border-slate-200/80 select-none ${className}`}
        title="Compensation details are strictly restricted to HR and Admin roles"
      >
        <Lock className="w-3.5 h-3.5 text-slate-400" />
        <span>Confidential (Masked)</span>
      </div>
    );
  }

  const formatAmount = (val) => {
    if (val === null || val === undefined || val === "") return "Not Specified";
    if (typeof val === "number") {
      const lpa = val >= 1000 ? val / 100000 : val;
      return `₹${Number(lpa.toFixed(2))} LPA`;
    }
    return val;
  };

  return (
    <div className={`flex flex-col gap-1 text-xs text-slate-800 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-slate-500 font-medium">Current:</span>
        <span className="font-bold font-mono text-slate-900">{formatAmount(currentCtc)}</span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-slate-500 font-medium">Expected:</span>
        <span className="font-bold font-mono text-blue-600">{formatAmount(expectedCtc)}</span>
      </div>
    </div>
  );
}
