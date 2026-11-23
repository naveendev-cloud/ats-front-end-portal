"use client";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { ROUTES } from "@/constants/routes.constant";
import { ArrowRight, CheckCircle2, FileCheck, Mail } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const refNumber = searchParams?.get("ref") || "APP-782910";

  return (
    <div className="max-w-md mx-auto py-12 text-center space-y-6">
      <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200/80 shadow-xs">
        <CheckCircle2 className="w-8 h-8" />
      </div>

      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Application Submitted Successfully
        </h1>
        <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
          Thank you for applying to Suffescom. Your profile and resume are securely received by our recruitment engineering team.
        </p>
      </div>

      <Card className="p-6 text-left space-y-4 bg-white border-slate-200 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Reference Code</span>
          <span className="text-xs font-mono font-bold text-slate-900 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-md tabular-nums">
            {refNumber}
          </span>
        </div>

        <div className="space-y-3 pt-1">
          <h2 className="text-xs font-bold text-slate-900">Next Steps in Pipeline</h2>
          <div className="space-y-2.5 text-xs text-slate-600">
            <div className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>A confirmation email with your reference code has been dispatched.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <FileCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>
                Our technical recruiters will review your qualifications within 2 business days.
              </span>
            </div>
          </div>
        </div>
      </Card>

      <div>
        <Link href={ROUTES.CAREERS}>
          <Button variant="outline" size="md" className="font-semibold shadow-2xs">
            <span>Explore other openings</span>
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default function ConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="text-center py-12 text-xs text-slate-400">Loading confirmation...</div>
      }
    >
      <ConfirmationContent />
    </Suspense>
  );
}
