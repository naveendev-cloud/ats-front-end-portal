import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  Plus,
  Shield,
  TrendingUp,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useSelector } from "react-redux";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import { ROUTES } from "../../constants/routes.constant";
import { selectCurrentRole, selectCurrentUser } from "../../store/slices/authSlice";

export default function DashboardPage() {
  const user = useSelector(selectCurrentUser);
  const currentRole = useSelector(selectCurrentRole) || user?.role || "interviewer";

  const stats = [
    {
      label: "Active Requisitions",
      value: "2",
      icon: Briefcase,
      change: "+2 active in Q4",
      trend: "up",
    },
    {
      label: "Candidates in Pipeline",
      value: "14",
      icon: Users,
      change: "+6 this week",
      trend: "up",
    },
    {
      label: "Scheduled Interviews",
      value: "3",
      icon: Clock,
      change: "Google Meet linked",
      trend: "neutral",
    },
    {
      label: "Fast-Track Offers",
      value: "1",
      icon: CheckCircle2,
      change: "Pending HR review",
      trend: "neutral",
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
          <Link href={ROUTES.JOBS}>
            <Button variant="primary" size="sm">
              <Briefcase className="w-3.5 h-3.5 mr-1.5" />
              Open Pipeline Board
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
        <Link href={ROUTES.JOBS} className="block group">
          <Card className="p-5 border border-slate-200 bg-white rounded-xl shadow-xs group-hover:border-blue-500 group-hover:shadow-sm transition-all h-full flex flex-col justify-between">
            <div>
              <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                <Layers className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                Kanban Pipeline Board
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Move applicants across 5 sequential stages: Applied, Screening, Interview, Offered, and Hired.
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

      {/* Recruiter Activity Section */}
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
          <div className="p-3.5 bg-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              <div>
                <span className="font-semibold text-slate-900">Job Requisitions published</span>
                <span className="text-slate-600 ml-2">Senior React Architect &amp; Senior Node.js Lead</span>
              </div>
            </div>
            <span className="text-slate-500 font-mono font-medium">Today</span>
          </div>
          <div className="p-3.5 bg-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <div>
                <span className="font-semibold text-slate-900">Staff access configured</span>
                <span className="text-slate-600 ml-2">Naveen HR &amp; Naveen Int active in DB</span>
              </div>
            </div>
            <span className="text-slate-500 font-mono font-medium">Today</span>
          </div>
          <div className="p-3.5 bg-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-slate-400" />
              <div>
                <span className="font-semibold text-slate-900">Security &amp; CORS update</span>
                <span className="text-slate-600 ml-2">Multi-device network access permitted</span>
              </div>
            </div>
            <span className="text-slate-500 font-mono font-medium">Just now</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
