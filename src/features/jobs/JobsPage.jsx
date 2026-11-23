import { Briefcase, Plus } from "lucide-react";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";

export default function JobsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-surface-900">Job Requisitions</h1>
          <p className="text-xs text-surface-500 mt-1">
            Manage open roles, custom pipeline stages, and publication status.
          </p>
        </div>
        <Button variant="primary" size="md">
          <Plus className="w-4 h-4 mr-1.5" />
          Create job
        </Button>
      </div>

      <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
        <div className="h-12 w-12 rounded-full bg-surface-100 text-surface-600 flex items-center justify-center mb-3">
          <Briefcase className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-semibold text-surface-900">No job requisitions created</h3>
        <p className="text-xs text-surface-500 max-w-sm mt-1">
          Create a job requisition to start receiving candidate applications through the public
          careers portal.
        </p>
      </Card>
    </div>
  );
}
