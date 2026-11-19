import { ROUTES } from "@/constants/routes.constant";
import Link from "next/link";

export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-surface-900 font-sans">
      {/* Top Brand Accent Stripe from Design Guide PDF (#2F5BEA) */}
      <div className="h-1 bg-brand w-full" />

      {/* Public Header matching PDF Page 1 */}
      <header className="h-16 border-b border-border px-6 md:px-12 flex items-center justify-between">
        <Link href={ROUTES.CAREERS} className="flex items-center">
          <span className="font-bold text-surface-900 text-lg tracking-tight">Suffescom</span>
        </Link>

        <div className="flex items-center gap-6">
          <Link
            href={ROUTES.CAREERS}
            className="text-sm font-normal text-surface-900 hover:text-brand transition-colors"
          >
            Open roles
          </Link>
          <Link
            href={ROUTES.JOBS}
            className="border border-border text-surface-900 px-3.5 py-1.5 rounded-md text-xs font-normal hover:bg-surface-50 transition-colors"
          >
            Staff login
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 md:px-12 py-8 sm:py-10">
        {children}
      </main>

      {/* Public Footer matching PDF Page 1 */}
      <footer className="border-t border-border py-8 px-6 md:px-12 text-xs text-surface-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>Suffescom Solutions · [COMPANY ADDRESS]</p>
          <Link href="#" className="hover:text-surface-900 underline transition-colors">
            Privacy policy
          </Link>
        </div>
      </footer>
    </div>
  );
}
