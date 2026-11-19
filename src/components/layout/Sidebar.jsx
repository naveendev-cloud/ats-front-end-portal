import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  LayoutDashboard,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { ROUTES } from "../../constants/routes.constant";
import { selectCurrentRole } from "../../store/slices/authSlice";
import {
  selectIsMobileSidebarOpen,
  selectIsSidebarOpen,
  setMobileSidebarOpen,
  toggleSidebar,
} from "../../store/slices/uiSlice";

export default function Sidebar() {
  const location = useLocation();
  const dispatch = useDispatch();
  const role = useSelector(selectCurrentRole);
  const isSidebarOpen = useSelector(selectIsSidebarOpen);
  const isMobileOpen = useSelector(selectIsMobileSidebarOpen);

  const navigation = [
    {
      name: "Dashboard",
      path: ROUTES.DASHBOARD,
      icon: LayoutDashboard,
      roles: ["admin", "HR", "hiring manager", "interviewer"],
    },
    {
      name: "Requisitions (Jobs)",
      path: ROUTES.JOBS,
      icon: Briefcase,
      roles: ["admin", "HR"],
    },
    {
      name: "Candidate Pipeline",
      path: ROUTES.CANDIDATES,
      icon: Users,
      roles: ["admin", "HR", "hiring manager", "interviewer"],
    },
    {
      name: "Scorecards",
      path: ROUTES.SCORECARDS,
      icon: ClipboardList,
      roles: ["admin", "HR", "hiring manager", "interviewer"],
    },
    {
      name: "Staff & Roles",
      path: ROUTES.USERS,
      icon: ShieldAlert,
      roles: ["admin"],
    },
  ];

  const allowedNav = navigation.filter((item) => !role || item.roles.includes(role));

  const renderNavLinks = () => (
    <nav className="flex-1 space-y-1 p-3">
      {allowedNav.map((item) => {
        const isActive =
          item.path === ROUTES.DASHBOARD
            ? location.pathname === ROUTES.DASHBOARD
            : location.pathname.startsWith(item.path);

        const Icon = item.icon;

        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => dispatch(setMobileSidebarOpen(false))}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
              isActive
                ? "bg-brand-50 text-brand-700 font-bold"
                : "text-surface-600 hover:bg-surface-100 hover:text-surface-900"
            }`}
          >
            <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-brand-600" : ""}`} />
            {isSidebarOpen && <span>{item.name}</span>}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col border-r border-surface-200 bg-white transition-all duration-200 ${
          isSidebarOpen ? "w-64" : "w-16"
        }`}
      >
        <div className="flex-1 flex flex-col pt-3">{renderNavLinks()}</div>
        <div className="p-3 border-t border-surface-200 flex justify-end">
          <button
            type="button"
            onClick={() => dispatch(toggleSidebar())}
            className="p-1.5 rounded-lg text-surface-500 hover:bg-surface-100 text-xs flex items-center justify-center w-full"
            aria-label={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            {isSidebarOpen ? (
              <ChevronLeft className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </div>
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
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white border-r border-surface-200 z-50">
            <div className="p-4 border-b border-surface-200 flex items-center justify-between">
              <span className="font-bold text-sm text-surface-900">Navigation</span>
            </div>
            {renderNavLinks()}
          </div>
        </div>
      )}
    </>
  );
}
