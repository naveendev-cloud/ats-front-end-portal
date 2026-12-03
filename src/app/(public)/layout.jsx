import { COMPANY_INFO } from "@/constants/company.constant";
import { ROUTES } from "@/constants/routes.constant";
import { ArrowRight, Building2, Shield } from "lucide-react";
import Link from "next/link";

export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900 relative">
      {/* Header */}
      <header className="sticky top-0 z-40 h-16 border-b border-slate-200 bg-white px-6 md:px-12 flex items-center justify-between">
        <Link href={ROUTES.CAREERS} className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-semibold text-sm">
            S
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-900 text-base">Suffescom</span>
            <span className="text-xs font-medium text-slate-600 border border-slate-200 bg-slate-50 px-2 py-0.5 rounded-md">
              Careers
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 text-xs font-medium text-slate-600">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>Open requisitions active</span>
          </div>

          <Link
            href={ROUTES.JOBS}
            className="inline-flex items-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-700 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5 text-slate-500" />
            <span>Staff Portal</span>
            <ArrowRight className="w-3 h-3 text-slate-400" />
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 md:px-12 py-10 sm:py-14">
        {children}
      </main>

      {/* High-Craft Public Footer */}
      <footer className="relative z-10 border-t border-slate-200/80 bg-white py-10 px-6 md:px-12 text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="h-6 w-6 rounded-lg bg-blue-50 text-blue-600 border border-blue-200/60 flex items-center justify-center font-bold text-xs">
              S
            </div>
            <p className="font-medium text-slate-700">
              {COMPANY_INFO.name} &middot; Engineering &amp; Technology Workspace
            </p>
          </div>
          <div className="flex items-center gap-2 text-slate-500 text-center md:text-right">
            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{COMPANY_INFO.address}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
