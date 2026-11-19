import { ShieldAlert, UserPlus } from "lucide-react";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";

export default function UsersPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-surface-900 tracking-tight">Staff & Roles</h1>
          <p className="text-xs text-surface-500 mt-1">
            Manage ATS staff members and assign RBAC roles (Admin, HR, Hiring Manager, Interviewer).
          </p>
        </div>
        <Button variant="primary" size="md">
          <UserPlus className="w-4 h-4 mr-1.5" />
          Invite Staff
        </Button>
      </div>

      <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
        <div className="h-12 w-12 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center mb-3">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-semibold text-surface-900">Staff Management Console</h3>
        <p className="text-xs text-surface-500 max-w-sm mt-1">
          Authorized administrators can view all staff users and update their system permissions.
        </p>
      </Card>
    </div>
  );
}
