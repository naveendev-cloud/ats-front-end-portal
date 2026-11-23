import { COMPANY_INFO } from "@/constants/company.constant";
import { ROUTES } from "@/constants/routes.constant";
import { ArrowRight, Briefcase, Building2, Shield, Sparkles } from "lucide-react";
import Link from "next/link";

export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50/70 text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900 relative">
      {/* Ambient Top Glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[340px] bg-gradient-to-b from-blue-500/10 via-blue-500/3 to-transparent blur-3xl pointer-events-none z-0" />

      {/* Modern Sticky Glass Header */}
      <header className="sticky top-0 z-40 h-16 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl px-6 md:px-12 flex items-center justify-between transition-all">
        <Link href={ROUTES.CAREERS} className="flex items-center gap-3 group">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white flex items-center justify-center font-bold text-sm shadow-sm shadow-blue-500/20 group-hover:scale-105 transition-transform">
            S
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900 text-base tracking-tight">Suffescom</span>
            <span className="text-[10px] font-semibold text-blue-700 border border-blue-200 bg-blue-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
              Careers
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100/80 border border-slate-200/80 text-[11px] font-medium text-slate-600">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Open Requisitions Active</span>
          </div>

          <Link
            href={ROUTES.JOBS}
            className="inline-flex items-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] text-slate-700 px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-2xs transition-all cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5 text-blue-600" />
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
