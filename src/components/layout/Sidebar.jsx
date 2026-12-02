"use client";

import { ROLE_DISPLAY, hasModuleAccess } from "@/constants/permissions.constant";
import { ROUTES } from "@/constants/routes.constant";
import { useSignOutMutation } from "@/store/api/authApi";
import { logout, selectCurrentRole, selectCurrentUser } from "@/store/slices/authSlice";
import { selectIsMobileSidebarOpen, setMobileSidebarOpen } from "@/store/slices/uiSlice";
import {
  BadgeIndianRupee,
  BarChart3,
  Briefcase,
  CalendarCheck,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Mail,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();
  const isMobileOpen = useSelector(selectIsMobileSidebarOpen);
  const user = useSelector(selectCurrentUser);
  const currentRole = useSelector(selectCurrentRole) || user?.role || "interviewer";
  const [signOutMutation] = useSignOutMutation();

  const handleLogout = async () => {
    try {
      await signOutMutation().unwrap();
    } catch {
      // Ignore network errors on logout
    }
    dispatch(logout());
    router.replace(ROUTES.LOGIN);
  };

  // Master navigation list with required module keys
  const allNavigationItems = [
    {
      name: "Dashboard",
      path: ROUTES.DASHBOARD,
      module: "dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Requisitions",
      path: ROUTES.REQUISITIONS,
      module: "requisitions",
      icon: ClipboardList,
    },
    {
      name: "Jobs & Pipelines",
      path: ROUTES.JOBS,
      href: `${ROUTES.JOBS}?view=directory`,
      module: "jobs",
      icon: Briefcase,
    },
    {
      name: "Candidates",
      path: ROUTES.CANDIDATES,
      module: "candidates",
      icon: Users,
    },
    {
      name: "Interviews",
      path: ROUTES.INTERVIEWS,
      module: "interviews",
      icon: CalendarCheck,
    },
    {
      name: "Offers",
      path: ROUTES.OFFERS,
      module: "offers",
      icon: BadgeIndianRupee,
    },
    {
      name: "Email Templates",
      path: ROUTES.EMAIL_TEMPLATES,
      module: "emailTemplates",
      icon: Mail,
    },
    {
      name: "Reports",
      path: ROUTES.REPORTS,
      module: "reports",
      icon: BarChart3,
    },
    {
      name: "Staff & Roles",
      path: ROUTES.USERS,
      module: "users",
      icon: ShieldCheck,
    },
  ];

  // Dynamically filter navigation items based on current logged in user's role
  const allowedNavItems = allNavigationItems.filter((item) =>
    hasModuleAccess(currentRole, item.module),
  );

  const roleInfo = ROLE_DISPLAY[currentRole] || {
    label: currentRole || "Staff",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  };

  const renderNavLinks = () => (
    <nav className="flex-1 space-y-1.5 px-3 py-4">
      <div className="px-3 pb-2 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
        Platform Operations
      </div>
      {allowedNavItems.map((item) => {
        const Icon = item.icon;
        const isActive =
          pathname === item.path ||
          (item.path !== ROUTES.DASHBOARD && pathname.startsWith(item.path));

        return (
          <Link
            key={item.name}
            href={item.href || item.path}
            onClick={() => dispatch(setMobileSidebarOpen(false))}
            className={`group flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all select-none relative ${
              isActive
                ? "bg-blue-50 text-blue-700 font-bold border border-blue-200/80 shadow-2xs before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-r-full before:bg-blue-600"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Icon
                className={`w-4 h-4 shrink-0 transition-colors ${
                  isActive ? "text-blue-600" : "text-slate-500 group-hover:text-slate-800"
                }`}
              />
              <span>{item.name}</span>
            </div>
            {isActive ? (
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
            ) : (
              <span className="h-1.5 w-1.5 rounded-full bg-transparent group-hover:bg-slate-300 transition-colors" />
            )}
          </Link>
        );
      })}
    </nav>
  );

  const renderUserCard = () => (
    <div className="p-3 border-t border-slate-200 bg-slate-50/80 shrink-0">
      <div className="flex items-center justify-between min-w-0 p-2 rounded-xl bg-white border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-900 truncate leading-tight">
              {user?.name || "Staff Member"}
            </p>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider font-mono">
                {roleInfo.label}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          title="Sign out of workspace"
          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-60 border-r border-slate-200 bg-white shrink-0 h-screen">
        {/* Brand header */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200 shrink-0">
          <Link href={ROUTES.JOBS} className="flex items-center gap-2.5 group">
            <div className="h-7 w-7 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
              S
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-slate-900 text-sm tracking-tight">Suffescom</span>
              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.2 rounded font-mono">
                ATS
              </span>
            </div>
          </Link>
        </div>

        {/* Dynamic Navigation Links based on logged-in role */}
        <div className="flex-1 flex flex-col overflow-y-auto">{renderNavLinks()}</div>

        {/* User Profile & Role Card */}
        {renderUserCard()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <button
            type="button"
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity border-none cursor-default"
            onClick={() => dispatch(setMobileSidebarOpen(false))}
            aria-label="Close mobile sidebar backdrop"
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white border-r border-slate-200 z-50">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                  S
                </div>
                <span className="font-bold text-sm text-slate-900">Suffescom ATS</span>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">{renderNavLinks()}</div>
            {renderUserCard()}
          </div>
        </div>
      )}
    </>
  );
}
