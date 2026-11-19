"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { ShieldAlert, UserCheck, UserPlus } from "lucide-react";

const STAFF_MEMBERS = [
  {
    id: "usr-1",
    name: "Gaurav Kumar",
    email: "gaurav.k@suffescom.com",
    role: "admin",
    status: "Active",
  },
  {
    id: "usr-2",
    name: "Pooja Sharma",
    email: "pooja.s@suffescom.com",
    role: "HR",
    status: "Active",
  },
  {
    id: "usr-3",
    name: "Vikram Singh",
    email: "vikram.s@suffescom.com",
    role: "hiring manager",
    status: "Active",
  },
  {
    id: "usr-4",
    name: "Naveen Dev",
    email: "naveen.d@suffescom.com",
    role: "interviewer",
    status: "Active",
  },
];

export default function StaffUsersPage() {
  const getRoleVariant = (role) => {
    switch (role) {
      case "admin":
        return "danger";
      case "HR":
        return "brand";
      case "hiring manager":
        return "warning";
      case "interviewer":
        return "neutral";
      default:
        return "neutral";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-surface-900 tracking-tight">Staff & Roles</h1>
          <p className="text-xs text-surface-500 mt-1">
            Manage company staff access and RBAC role assignments (Admin, HR, Hiring Manager,
            Interviewer).
          </p>
        </div>
        <Button variant="primary" size="md">
          <UserPlus className="w-4 h-4 mr-1.5" />
          Invite Staff Member
        </Button>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border bg-surface-50 text-surface-600 font-semibold">
                <th className="p-3.5 pl-5">Staff Member</th>
                <th className="p-3.5">Email</th>
                <th className="p-3.5">Assigned Role</th>
                <th className="p-3.5">Account Status</th>
                <th className="p-3.5 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-surface-800">
              {STAFF_MEMBERS.map((member) => (
                <tr key={member.id} className="hover:bg-surface-50/80 transition-colors">
                  <td className="p-3.5 pl-5 font-bold text-surface-900 flex items-center gap-2.5">
                    <div className="h-7 w-7 rounded-full bg-surface-100 border border-border flex items-center justify-center font-bold text-[11px] text-surface-600">
                      {member.name.charAt(0)}
                    </div>
                    <span>{member.name}</span>
                  </td>
                  <td className="p-3.5 text-surface-600">{member.email}</td>
                  <td className="p-3.5">
                    <Badge variant={getRoleVariant(member.role)}>
                      <ShieldAlert className="w-3 h-3 mr-1" />
                      {member.role}
                    </Badge>
                  </td>
                  <td className="p-3.5">
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                      <UserCheck className="w-3.5 h-3.5" />
                      {member.status}
                    </span>
                  </td>
                  <td className="p-3.5 pr-5 text-right">
                    <Button variant="ghost" size="sm">
                      Change Role
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
