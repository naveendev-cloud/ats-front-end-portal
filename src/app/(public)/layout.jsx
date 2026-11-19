import { ROUTES } from "@/constants/routes.constant";
import Link from "next/link";

export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-surface-900 font-sans">
      {/* Top Red Accent Stripe from UI Design PDF */}
      <div className="h-1 bg-brand w-full" />

      {/* Public Header */}
      <header className="h-16 border-b border-border bg-white px-6 md:px-12 flex items-center justify-between">
        <Link href={ROUTES.CAREERS} className="flex items-center gap-2">
          <span className="font-bold text-surface-900 text-lg tracking-tight">Suffescom</span>
        </Link>

        <div className="flex items-center gap-6">
          <Link
            href={ROUTES.CAREERS}
            className="text-xs sm:text-sm font-medium text-surface-800 hover:text-brand transition-colors"
          >
            Open roles
          </Link>
          <Link
            href={ROUTES.LOGIN}
            className="border border-border text-surface-800 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium hover:bg-surface-50 transition-colors"
          >
            Staff login
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 md:px-12 py-8 sm:py-12">
        {children}
      </main>

      {/* Public Footer */}
      <footer className="border-t border-border bg-white py-8 px-6 md:px-12 text-xs text-surface-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>Suffescom Solutions · [COMPANY ADDRESS]</p>
          <Link href="#" className="hover:text-surface-900 transition-colors">
            Privacy policy
          </Link>
        </div>
      </footer>
    </div>
  );
}
