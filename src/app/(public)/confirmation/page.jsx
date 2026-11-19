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
    <div className="max-w-lg mx-auto py-12 text-center space-y-6">
      <div className="mx-auto h-16 w-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
        <CheckCircle2 className="w-10 h-10" />
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-surface-900 tracking-tight">
          Application Received!
        </h1>
        <p className="text-sm text-surface-500">
          Thank you for applying to Suffescom. We have received your application and resume.
        </p>
      </div>

      <Card className="p-6 text-left space-y-4 bg-white border-border">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <span className="text-xs text-surface-500 font-medium">Application Reference</span>
          <span className="text-xs font-mono font-bold text-surface-900 bg-surface-100 px-2.5 py-1 rounded-md">
            {refNumber}
          </span>
        </div>

        <div className="space-y-3 pt-1">
          <h2 className="text-xs font-bold text-surface-900 uppercase tracking-wider">
            What Happens Next?
          </h2>
          <div className="space-y-2.5 text-xs text-surface-600">
            <div className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-brand shrink-0 mt-0.5" />
              <span>A confirmation email with your reference code has been dispatched.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <FileCheck className="w-4 h-4 text-brand shrink-0 mt-0.5" />
              <span>
                Our technical recruiters will review your qualifications within 2–3 business days.
              </span>
            </div>
          </div>
        </div>
      </Card>

      <div>
        <Link href={ROUTES.CAREERS}>
          <Button variant="outline" size="md">
            <span>Explore Other Openings</span>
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
        <div className="text-center py-12 text-xs text-surface-400">Loading confirmation...</div>
      }
    >
      <ConfirmationContent />
    </Suspense>
  );
}
