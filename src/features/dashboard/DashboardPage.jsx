import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  Users,
} from "lucide-react";
import Link from "next/link";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import { ROUTES } from "../../constants/routes.constant";
import { useGetDashboardSummaryQuery } from "../../store/api/reportsApi";

function formatRelativeTime(dateInput) {
  if (!dateInput) return "Just now";
  const diffMs = Date.now() - new Date(dateInput).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function formatActivityLabel(entry) {
  const entity = (entry.entityType || "record").replace(/_/g, " ");
  const action = (entry.action || "updated").replace(/_/g, " ");
  const detail =
    entry.metadata?.title ||
    entry.metadata?.name ||
    entry.metadata?.reason ||
    entry.entityId ||
    "";
  return {
    title: `${entity.charAt(0).toUpperCase() + entity.slice(1)} ${action}`,
    detail: detail ? `${detail} · by ${entry.actorName}` : `by ${entry.actorName}`,
  };
}

export default function DashboardPage() {
  const { data: summary, isLoading } = useGetDashboardSummaryQuery();
  const s = summary?.stats || {};
  const recentActivities = summary?.recentActivities || [];

  const stats = [
    {
      label: "Active Jobs",
      value: isLoading ? "—" : String(s.activeJobs ?? 0),
      icon: Briefcase,
      change: `${s.pendingRequisitions ?? 0} requisitions pending approval`,
      trend: (s.activeJobs ?? 0) > 0 ? "up" : "neutral",
    },
    {
      label: "Candidates in Pipeline",
      value: isLoading ? "—" : String(s.candidatesInPipeline ?? 0),
      icon: Users,
      change: `${s.totalCandidates ?? 0} total candidate profiles`,
      trend: (s.candidatesInPipeline ?? 0) > 0 ? "up" : "neutral",
    },
    {
      label: "Scheduled Interviews",
      value: isLoading ? "—" : String(s.scheduledInterviews ?? 0),
      icon: Clock,
      change: "Google Meet & panel rounds",
      trend: "neutral",
    },
    {
      label: "Offers Accepted",
      value: isLoading ? "—" : String(s.acceptedOffers ?? 0),
      icon: CheckCircle2,
      change: `${s.pendingOffers ?? 0} draft / sent offers`,
      trend: (s.acceptedOffers ?? 0) > 0 ? "up" : "neutral",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Workspace Overview Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Workspace Overview
            </h1>
            <span className="text-[11px] font-semibold font-mono text-blue-700 bg-blue-50 border border-blue-200/80 px-2 py-0.5 rounded-full">
              Live DB
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Real-time pipeline metrics, active hiring stages, and interview schedules.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link href={`${ROUTES.JOBS}?view=directory`}>
            <Button variant="primary" size="sm">
              <Briefcase className="w-3.5 h-3.5 mr-1.5" />
              Open Jobs &amp; Pipelines
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Stat Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.label}
              className="p-5 border border-slate-200 rounded-xl bg-white shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {stat.label}
                </span>
                <div className="h-9 w-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div className="mt-4">
                <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 tracking-tight">
                  {stat.value}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-1 font-medium">
                  {stat.trend === "up" && (
                    <span className="inline-flex items-center text-emerald-600 font-semibold font-mono">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  )}
                  <span>{stat.change}</span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Quick Navigation Panels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link href={`${ROUTES.JOBS}?view=directory`} className="block group">
          <Card className="p-5 border border-slate-200 bg-white rounded-xl shadow-xs group-hover:border-blue-500 group-hover:shadow-sm transition-all h-full flex flex-col justify-between">
            <div>
              <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                <Layers className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                Kanban Pipeline Board
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Move applicants across 5 sequential stages: Applied, Screening, Tech round, HR round, and Offer.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-600">
              <span>Launch pipeline</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Card>
        </Link>

        <Link href={ROUTES.CANDIDATES} className="block group">
          <Card className="p-5 border border-slate-200 bg-white rounded-xl shadow-xs group-hover:border-blue-500 group-hover:shadow-sm transition-all h-full flex flex-col justify-between">
            <div>
              <div className="h-8 w-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center mb-3">
                <Users className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                Candidates Directory
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Unified candidate profiles with experience history, resumes, and automated CTC privacy masking.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-600">
              <span>View candidates</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Card>
        </Link>

        <Link href={ROUTES.INTERVIEWS} className="block group">
          <Card className="p-5 border border-slate-200 bg-white rounded-xl shadow-xs group-hover:border-blue-500 group-hover:shadow-sm transition-all h-full flex flex-col justify-between">
            <div>
              <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                <Calendar className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                Interviews &amp; Scorecards
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Schedule rounds with verified Google Meet conferencing and submit structured interview scorecards.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-600">
              <span>Manage interviews</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Card>
        </Link>
      </div>

      {/* Live Recruiter Activity Section */}
      <Card className="p-6 border border-slate-200 bg-white rounded-xl shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Recent Pipeline Activity</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live audit events from recruitment workflows and candidate submissions.
            </p>
          </div>
          <span className="text-[11px] font-mono text-slate-500 font-medium">Append-Only Audit</span>
        </div>

        <div className="border border-slate-200 rounded-lg overflow-hidden divide-y divide-slate-100 text-xs">
          {isLoading ? (
            <div className="p-4 text-slate-500">Loading live activity...</div>
          ) : recentActivities.length === 0 ? (
            <div className="p-4 text-slate-500">No activity recorded yet.</div>
          ) : (
            recentActivities.map((entry, idx) => {
              const { title, detail } = formatActivityLabel(entry);
              return (
                <div
                  key={entry.id}
                  className={`p-3.5 flex items-center justify-between gap-4 ${
                    idx === 0 ? "bg-slate-50" : "bg-white"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="h-2 w-2 rounded-full bg-blue-600 shrink-0" />
                    <div className="truncate">
                      <span className="font-semibold text-slate-900">{title}</span>
                      <span className="text-slate-600 ml-2">{detail}</span>
                    </div>
                  </div>
                  <span className="text-slate-500 font-mono font-medium shrink-0">
                    {formatRelativeTime(entry.createdAt)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </Card>
    </div>
  );
}
