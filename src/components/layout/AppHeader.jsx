import { LogOut, Menu, Shield, User } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useSignOutMutation } from "../../store/api/authApi";
import { logout, selectCurrentUser } from "../../store/slices/authSlice";
import { toggleMobileSidebar } from "../../store/slices/uiSlice";
import Badge from "../ui/Badge";
import Button from "../ui/Button";

export default function AppHeader() {
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const [triggerSignOut, { isLoading }] = useSignOutMutation();

  const handleLogout = async () => {
    try {
      await triggerSignOut().unwrap();
    } catch {
      // ignore
    } finally {
      dispatch(logout());
    }
  };

  const getRoleVariant = (role) => {
    switch (role) {
      case "admin":
        return "danger";
      case "HR":
        return "brand";
      case "hiring manager":
        return "warning";
      case "interviewer":
        return "neutral";
      default:
        return "neutral";
    }
  };

  return (
    <header className="h-16 border-b border-surface-200 bg-white px-4 md:px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => dispatch(toggleMobileSidebar())}
          className="md:hidden p-2 rounded-lg text-surface-600 hover:bg-surface-100"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
            S
          </div>
          <span className="font-bold text-surface-900 tracking-tight text-sm hidden sm:inline">
            Suffescom ATS
          </span>
          <span className="text-xs text-surface-400 font-medium hidden sm:inline">Backoffice</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {user && (
          <div className="flex items-center gap-2 border-r border-surface-200 pr-3">
            <div className="h-8 w-8 rounded-full bg-surface-100 border border-surface-200 flex items-center justify-center text-surface-600">
              <User className="w-4 h-4" />
            </div>
            <div className="hidden lg:flex flex-col text-left">
              <span className="text-xs font-semibold text-surface-900 leading-tight">
                {user.name || "Staff Member"}
              </span>
              <span className="text-[11px] text-surface-500 leading-tight">{user.email}</span>
            </div>
            {user.role && (
              <Badge variant={getRoleVariant(user.role)} size="sm">
                <Shield className="w-3 h-3 mr-1" />
                {user.role}
              </Badge>
            )}
          </div>
        )}

        <Button
          variant="ghost"
          size="sm"
          isLoading={isLoading}
          onClick={handleLogout}
          className="text-surface-600 hover:text-red-600 hover:bg-red-50"
          aria-label="Sign out of portal"
        >
          <LogOut className="w-4 h-4 mr-1.5" />
          <span className="hidden sm:inline">Sign Out</span>
        </Button>
      </div>
    </header>
  );
}
