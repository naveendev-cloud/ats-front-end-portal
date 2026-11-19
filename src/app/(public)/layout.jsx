import { ROUTES } from "@/constants/routes.constant";
import { Lock } from "lucide-react";
import Link from "next/link";

export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-surface-muted text-surface-900">
      {/* Public Header */}
      <header className="h-16 border-b border-border bg-white sticky top-0 z-20 px-4 md:px-8 flex items-center justify-between">
        <Link href={ROUTES.CAREERS} className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-brand flex items-center justify-center text-white font-bold text-sm shadow-xs">
            S
          </div>
          <span className="font-bold text-surface-900 text-base tracking-tight">Suffescom</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 font-semibold border border-brand-200">
            Careers
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <Link
            href={ROUTES.LOGIN}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-surface-600 hover:text-brand transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Staff Portal</span>
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-8">{children}</main>

      {/* Public Footer */}
      <footer className="border-t border-border bg-white py-6 px-4 text-center text-xs text-surface-500">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© {new Date().getFullYear()} Suffescom Solutions. All rights reserved.</p>
          <div className="flex items-center gap-4 text-surface-500">
            <Link href={ROUTES.CAREERS} className="hover:text-surface-900">
              Open Positions
            </Link>
            <Link href={ROUTES.LOGIN} className="hover:text-surface-900">
              Employee Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
