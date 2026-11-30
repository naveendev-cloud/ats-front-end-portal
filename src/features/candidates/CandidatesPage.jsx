import { Filter, Search, UserCheck } from "lucide-react";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import CTCMaskView from "./components/CTCMaskView";

export default function CandidatesPage() {
  const sampleCandidate = {
    name: "Aman Sharma",
    email: "aman.sharma@example.com",
    role: "Senior Full Stack Engineer",
    current_ctc: 1800000,
    expected_ctc: 2400000,
    stage: "Technical Round",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Candidate Pipeline</h1>
          <p className="text-xs text-slate-500 mt-1">
            Track candidates across screening, interviews, and offer stages.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="shadow-2xs">
            <Filter className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
            Filter
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex-1 max-w-sm">
          <Input
            placeholder="Search candidates by name, email, or skill..."
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </div>

      {/* Candidate Card Showcase with CTC Masking */}
      <Card className="border border-slate-200 bg-white p-6 rounded-xl shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-blue-50 text-blue-700 font-bold flex items-center justify-center text-sm border border-blue-200">
              AS
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">{sampleCandidate.name}</h3>
              <p className="text-xs text-slate-500">{sampleCandidate.email}</p>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-semibold border border-amber-200">
            <UserCheck className="w-3.5 h-3.5 text-amber-600" />
            {sampleCandidate.stage}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <span className="text-xs font-medium text-slate-500 block mb-1">Applying For</span>
            <p className="text-xs font-semibold text-slate-900">{sampleCandidate.role}</p>
          </div>
          <div>
            <span className="text-xs font-medium text-slate-500 block mb-1">
              Compensation (Role-Guarded)
            </span>
            <CTCMaskView
              currentCtc={sampleCandidate.current_ctc}
              expectedCtc={sampleCandidate.expected_ctc}
            />
          </div>
        </div>
      </Card>
    </div>
  );
}
