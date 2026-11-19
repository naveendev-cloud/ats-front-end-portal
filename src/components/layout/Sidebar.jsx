"use client";

import { ROUTES } from "@/constants/routes.constant";
import { selectCurrentRole } from "@/store/slices/authSlice";
import { selectIsMobileSidebarOpen, setMobileSidebarOpen } from "@/store/slices/uiSlice";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";

export default function Sidebar() {
  const pathname = usePathname();
  const dispatch = useDispatch();
  const role = useSelector(selectCurrentRole);
  const isMobileOpen = useSelector(selectIsMobileSidebarOpen);

  const navigation = [
    {
      name: "Jobs",
      path: ROUTES.JOBS,
      roles: ["admin", "HR", "hiring manager", "interviewer"],
    },
    {
      name: "Candidates",
      path: ROUTES.CANDIDATES,
      roles: ["admin", "HR", "hiring manager", "interviewer"],
    },
    {
      name: "Interviews",
      path: ROUTES.INTERVIEWS,
      roles: ["admin", "HR", "hiring manager", "interviewer"],
    },
    {
      name: "Reports",
      path: "/reports",
      roles: ["admin", "HR"],
    },
    {
      name: "Settings",
      path: ROUTES.USERS,
      roles: ["admin", "HR"],
    },
  ];

  const allowedNav = navigation.filter((item) => !role || item.roles.includes(role));

  const renderNavLinks = () => (
    <nav className="flex-1 space-y-1 p-3">
      {allowedNav.map((item) => {
        const isActive =
          item.path === ROUTES.JOBS
            ? pathname === ROUTES.JOBS ||
              pathname.startsWith("/jobs") ||
              pathname === ROUTES.DASHBOARD
            : pathname.startsWith(item.path);

        return (
          <Link
            key={item.name}
            href={item.path}
            onClick={() => dispatch(setMobileSidebarOpen(false))}
            className={`block px-3.5 py-2 rounded-lg text-sm transition-colors ${
              isActive
                ? "bg-brand-100 text-brand font-semibold"
                : "text-surface-700 hover:bg-surface-100 hover:text-surface-900 font-normal"
            }`}
          >
            {item.name}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop Sidebar matching PDF page 3 & 4 */}
      <aside className="hidden md:flex flex-col w-52 border-r border-border bg-white shrink-0">
        <div className="h-16 px-5 flex items-center border-b border-transparent">
          <Link href={ROUTES.JOBS} className="font-bold text-surface-900 text-base tracking-tight">
            Suffescom ATS
          </Link>
        </div>
        <div className="flex-1 flex flex-col pt-1">{renderNavLinks()}</div>
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <button
            type="button"
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity border-none cursor-default"
            onClick={() => dispatch(setMobileSidebarOpen(false))}
            aria-label="Close mobile sidebar backdrop"
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white border-r border-border z-50">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <span className="font-bold text-sm text-surface-900">Suffescom ATS</span>
            </div>
            {renderNavLinks()}
          </div>
        </div>
      )}
    </>
  );
}
