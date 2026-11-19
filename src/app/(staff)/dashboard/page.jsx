"use client";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { ROLES } from "@/constants/permissions.constant";
import { ROUTES } from "@/constants/routes.constant";
import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import { selectCurrentUser } from "@/store/slices/authSlice";
import { Briefcase, CheckCircle2, Clock, Plus, Users } from "lucide-react";
import Link from "next/link";
import { useSelector } from "react-redux";

export default function StaffDashboardPage() {
  const user = useSelector(selectCurrentUser);

  const stats = [
    { label: "Active Requisitions", value: "8", icon: Briefcase, change: "+2 this week" },
    { label: "Candidates in Pipeline", value: "148", icon: Users, change: "12 needs review" },
    { label: "Interviews Today", value: "5", icon: Clock, change: "Next at 2:30 PM" },
    { label: "Offers Accepted", value: "3", icon: CheckCircle2, change: "1 pending start" },
  ];

  return (
    <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.HR, ROLES.HIRING_MANAGER]}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-surface-900 tracking-tight">
              Workspace Overview
            </h1>
            <p className="text-xs text-surface-500 mt-1">
              Welcome, <strong>{user?.name || "Staff"}</strong>. Here is your team recruitment
              summary.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href={ROUTES.JOBS}>
              <Button variant="primary" size="md">
                <Plus className="w-4 h-4 mr-1.5" />
                Manage Requisitions
              </Button>
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-surface-500">{stat.label}</span>
                  <div className="h-8 w-8 rounded-lg bg-brand-50 text-brand flex items-center justify-center">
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

        {/* Recent Pipeline Activity */}
        <Card className="p-6">
          <h2 className="text-sm font-bold text-surface-900 mb-3">Recent Candidate Activity</h2>
          <p className="text-xs text-surface-500">
            Candidates submitting applications through the careers portal will populate your
            pipeline board in real time.
          </p>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
