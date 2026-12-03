"use client";

import Card from "@/components/ui/Card";
import SearchableSelect from "@/components/ui/SearchableSelect";
import { ROLES } from "@/constants/permissions.constant";
import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import { useGetJobsQuery } from "@/store/api/jobsApi";
import { useGetFunnelReportQuery, useGetSourcesReportQuery } from "@/store/api/reportsApi";
import { BarChart3, Filter, Layers, TrendingUp } from "lucide-react";
import { useState } from "react";

function ReportsContent() {
  const [selectedJobId, setSelectedJobId] = useState("");

  const { data: jobsData } = useGetJobsQuery({ limit: 100 });
  const jobs = jobsData?.jobs || [];

  const queryParams = selectedJobId ? { jobId: selectedJobId } : undefined;
  const {
    data: funnel = [],
    isLoading: loadingFunnel,
    isError: funnelError,
    refetch: refetchFunnel,
  } = useGetFunnelReportQuery(queryParams);
  const {
    data: sources = [],
    isLoading: loadingSources,
    isError: sourcesError,
    refetch: refetchSources,
  } = useGetSourcesReportQuery(queryParams);

  const totalFunnelApps = funnel.reduce((sum, s) => sum + s.active + s.rejected, 0);
  const totalSourceApps = sources.reduce((sum, s) => sum + s.count, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Recruitment Reports</h1>
          <p className="text-xs text-slate-500 mt-1">
            Stage-wise hiring funnel conversion and candidate source breakdown.
          </p>
        </div>

        <div className="flex items-center gap-2 min-w-[260px]">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <SearchableSelect
            className="flex-1"
            value={selectedJobId}
            onChange={(val) => setSelectedJobId(val)}
            emptyOptionLabel="All Jobs"
            searchPlaceholder="Search by job title or ID..."
            options={jobs.map((job) => ({
              value: job.id,
              label: job.title,
              sublabel: job.location || job.status,
              badge: job.id,
            }))}
          />
        </div>
      </div>

      {(funnelError || sourcesError) && (
        <Card className="p-4 border border-rose-200 bg-rose-50 text-xs text-rose-700 flex items-center justify-between">
          <span>Failed to load one or more recruitment reports.</span>
          <button
            type="button"
            onClick={() => {
              refetchFunnel();
              refetchSources();
            }}
            className="font-semibold underline cursor-pointer"
          >
            Retry
          </button>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Funnel Report */}
        <Card className="p-6 border border-slate-200 bg-white rounded-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">Hiring Funnel Counts</h2>
            </div>
            <span className="text-xs font-mono text-slate-500">
              {totalFunnelApps} total applications
            </span>
          </div>

          {loadingFunnel ? (
            <p className="text-xs text-slate-500">Loading funnel data...</p>
          ) : funnel.length === 0 ? (
            <p className="text-xs text-slate-500">No applications recorded for this filter.</p>
          ) : (
            <div className="space-y-3">
              {funnel.map((row) => {
                const rowTotal = row.active + row.rejected;
                const pct =
                  totalFunnelApps > 0 ? Math.round((rowTotal / totalFunnelApps) * 100) : 0;
                return (
                  <div key={row.stage} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">{row.stage}</span>
                      <span className="font-mono text-slate-600">
                        <strong className="text-emerald-700">{row.active} active</strong>
                        {row.rejected > 0 && (
                          <span className="text-rose-600 ml-2">{row.rejected} rejected</span>
                        )}
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all"
                        style={{ width: `${Math.max(pct, 4)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Source Report */}
        <Card className="p-6 border border-slate-200 bg-white rounded-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">Candidate Source Report</h2>
            </div>
            <span className="text-xs font-mono text-slate-500">{sources.length} sources</span>
          </div>

          {loadingSources ? (
            <p className="text-xs text-slate-500">Loading source data...</p>
          ) : sources.length === 0 ? (
            <p className="text-xs text-slate-500">No source data available yet.</p>
          ) : (
            <div className="space-y-3">
              {sources.map((item) => {
                const pct =
                  totalSourceApps > 0 ? Math.round((item.count / totalSourceApps) * 100) : 0;
                return (
                  <div
                    key={item.source}
                    className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <BarChart3 className="w-4 h-4 text-slate-400" />
                      <span className="text-xs font-semibold text-slate-800">{item.source}</span>
                    </div>
                    <div className="text-xs font-mono text-slate-700">
                      <strong>{item.count}</strong> <span className="text-slate-400">({pct}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export default function ReportsPage() {
  return (
    <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.HR, ROLES.HIRING_MANAGER]}>
      <ReportsContent />
    </ProtectedRoute>
  );
}
