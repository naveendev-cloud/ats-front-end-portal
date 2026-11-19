import { Briefcase, CheckCircle2, Clock, Users } from "lucide-react";
import { useSelector } from "react-redux";
import Card from "../../components/ui/Card";
import { selectCurrentUser } from "../../store/slices/authSlice";

export default function DashboardPage() {
  const user = useSelector(selectCurrentUser);

  const stats = [
    { label: "Active Jobs", value: "12", icon: Briefcase, change: "+2 this month" },
    { label: "Total Candidates", value: "148", icon: Users, change: "+24 this week" },
    { label: "Interviews Today", value: "6", icon: Clock, change: "Next at 2:00 PM" },
    { label: "Offers Accepted", value: "3", icon: CheckCircle2, change: "+1 yesterday" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-surface-900 tracking-tight">
            Welcome back, {user?.name || "Staff"}
          </h1>
          <p className="text-xs text-surface-500 mt-1">
            Here is your recruitment overview and active pipeline status.
          </p>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-surface-500">{stat.label}</span>
                <div className="h-8 w-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-2xl font-bold text-surface-900">{stat.value}</div>
                <div className="text-[11px] text-surface-400 mt-1">{stat.change}</div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Recruiter Activity Section */}
      <Card>
        <h2 className="text-sm font-bold text-surface-900 mb-3">Recent Pipeline Activity</h2>
        <p className="text-xs text-surface-500">
          Real-time candidate submissions and stage moves will appear here once candidate pipeline
          is active.
        </p>
      </Card>
    </div>
  );
}
