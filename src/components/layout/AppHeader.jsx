"use client";

import Button from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes.constant";
import { useSignOutMutation } from "@/store/api/authApi";
import { logout, selectCurrentUser } from "@/store/slices/authSlice";
import { toggleMobileSidebar } from "@/store/slices/uiSlice";
import { LogOut, Menu } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";

export default function AppHeader() {
  const router = useRouter();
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
      router.push(ROUTES.LOGIN);
    }
  };

  return (
    <div className="w-full">
      {/* Top red stripe */}
      <div className="h-1 bg-brand w-full" />

      <header className="h-14 border-b border-border bg-white px-4 md:px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => dispatch(toggleMobileSidebar())}
            className="md:hidden p-1.5 rounded-lg text-surface-600 hover:bg-surface-100 cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-surface-900 text-sm md:hidden">Suffescom ATS</span>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <div className="text-right">
              <span className="text-xs font-semibold text-surface-900 block leading-tight">
                {user.name || "Staff Member"}
              </span>
              <span className="text-[11px] text-surface-400 capitalize">
                {user.role || "Recruiter"}
              </span>
            </div>
          )}

          <Button
            variant="outline"
            size="sm"
            isLoading={isLoading}
            onClick={handleLogout}
            className="text-xs"
            aria-label="Sign out"
          >
            <LogOut className="w-3.5 h-3.5 mr-1" />
            Sign Out
          </Button>
        </div>
      </header>
    </div>
  );
}
