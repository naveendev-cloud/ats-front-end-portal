import { ShieldAlert } from "lucide-react";
import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import Button from "../../../components/ui/Button";
import { ROUTES } from "../../../constants/routes.constant";
import { selectCurrentRole, selectIsAuthenticated } from "../../../store/slices/authSlice";

/**
 * Route protection wrapper requiring authentication and optional role permission
 * @param {Object} props
 * @param {string[]} [props.allowedRoles]
 * @param {React.ReactNode} props.children
 */
export default function ProtectedRoute({ allowedRoles, children }) {
  const location = useLocation();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const currentRole = useSelector(selectCurrentRole);

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  if (allowedRoles && (!currentRole || !allowedRoles.includes(currentRole))) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl bg-white border border-surface-200 mt-6">
        <div className="h-12 w-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold text-surface-900">Restricted Access</h2>
        <p className="mt-1 text-xs text-surface-500 max-w-md">
          Your current role (<strong>{currentRole || "none"}</strong>) does not have permission to
          view this section. Please contact your ATS administrator.
        </p>
        <div className="mt-5">
          <Button variant="outline" size="sm" onClick={() => window.history.back()}>
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return children;
}
