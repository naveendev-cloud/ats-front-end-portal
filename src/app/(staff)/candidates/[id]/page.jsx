"use client";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { ROUTES } from "@/constants/routes.constant";
import { DEFAULT_PIPELINE } from "@/features/jobs/data/jobsMockData";
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronRight,
  Download,
  FileCheck,
  FileText,
  Mail,
  Phone,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

export default function CandidateDetailPage() {
  const params = useParams();
  const router = useRouter();
  const candidateId = params?.id;

  const [activeTab, setActiveTab] = useState("Overview");
  const [noteText, setNoteText] = useState("");
  const [notesList, setNotesList] = useState([]);

  // Lookup candidate dynamically across all stages of DEFAULT_PIPELINE
  let foundCandidate = null;
  let foundStageName = "Applied";

  for (const stage of DEFAULT_PIPELINE) {
    const match = stage.cards.find((c) => c.id === candidateId);
    if (match) {
      foundCandidate = match;
      foundStageName = stage.name;
      break;
    }
  }

  // Fallback defaults if candidate is not found or id is custom
  const candidate = foundCandidate || {
    id: candidateId || "cand-1",
    name: "Sneha Kapoor",
    role: "Senior Node.js developer",
    experience: "5 yrs",
    stage: "Screening",
    appliedOn: "16 Nov 2026",
    source: "Naukri",
    email: "sneha.kapoor@example.com",
    phone: "+91 98765 88990",
    currentCompany: "Zomato",
    noticePeriod: "30 days",
    currentCtc: "₹17 LPA",
    expectedCtc: "₹25 LPA",
    resumeFileName: "Sneha_Kapoor_Resume.pdf",
    screeningAnswers: [
      {
        question: "Notice period <= 30 days?",
        answer: "Yes",
      },
      {
        question: "Experience in building high-scale distributed systems?",
        answer: "Yes (Docker, AWS, microservices)",
      },
    ],
    activities: [
      {
        title: "Moved to Screening by HR Lead",
        timestamp: "16 Nov 2026, 3:00 pm",
      },
      {
        title: "Application received through Naukri",
        timestamp: "15 Nov 2026, 11:20 am",
      },
    ],
  };

  const initials = candidate.name
    ? candidate.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "CD";

  const tabs = ["Overview", "Resume", "Interviews", "Notes", "Activity"];

  const handleSaveNote = () => {
    if (!noteText.trim()) return;
    setNotesList([
      {
        id: Date.now(),
        author: "You (Admin)",
        text: noteText.trim(),
        timestamp: "Just now",
      },
      ...notesList,
    ]);
    setNoteText("");
  };

  return (
    <div className="space-y-6">
      {/* Clean Breadcrumb Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border/70 pb-3">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-surface-500 font-medium"
        >
          <Link href={ROUTES.JOBS} className="hover:text-brand transition-colors text-surface-500">
            Jobs & Pipelines
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-surface-300 shrink-0" />
          <Link
            href="/jobs?jobId=job-1"
            className="hover:text-brand transition-colors text-surface-500"
          >
            Senior Node.js developer
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-surface-300 shrink-0" />
          <span className="text-surface-900 font-semibold">{candidate.name}</span>
        </nav>

        <Link
          href="/jobs?jobId=job-1"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-surface-600 hover:text-brand transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Pipeline
        </Link>
      </div>

      {/* Candidate Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-full bg-brand-50 text-brand font-bold flex items-center justify-center text-sm shrink-0 border border-brand-200">
            {initials}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-surface-900 leading-tight">{candidate.name}</h1>
            <div className="flex items-center gap-2 text-xs text-surface-500 mt-1">
              <span>
                {candidate.role || "Senior Node.js developer"} / {candidate.experience || "4 yrs"}
              </span>
              <span className="bg-surface-100 text-surface-700 px-2.5 py-0.5 rounded text-xs font-semibold">
                {candidate.stage || foundStageName}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="md"
            onClick={() => {
              alert(`Candidate ${candidate.name} rejected.`);
              router.push("/jobs?jobId=job-1");
            }}
            className="border-border text-rose-600 text-xs px-4 py-2 rounded-lg font-medium hover:bg-rose-50 hover:border-rose-200 cursor-pointer"
          >
            Reject
          </Button>
          <Button
            variant="outline"
            size="md"
            onClick={() => alert(`Moved ${candidate.name} to next stage.`)}
            className="border-border text-surface-900 text-xs px-4 py-2 rounded-lg font-medium hover:bg-surface-50 cursor-pointer"
          >
            Advance Stage
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => alert(`Opening interview scheduler for ${candidate.name}...`)}
            className="text-xs px-4 py-2 rounded-lg font-medium cursor-pointer"
          >
            Schedule Interview
          </Button>
        </div>
      </div>

      {/* Tabs Row */}
      <div className="border-b border-border flex items-center gap-6 text-sm">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`pb-3 transition-colors cursor-pointer text-xs sm:text-sm ${
              activeTab === tab
                ? "border-b-2 border-brand text-surface-900 font-semibold"
                : "text-surface-500 hover:text-surface-900 font-normal"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (col-span-2) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card: Application */}
          <Card className="p-6 border border-border rounded-xl bg-white space-y-4">
            <h2 className="text-base font-bold text-surface-900">Application Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3.5 gap-x-6 text-xs">
              <div className="flex justify-between sm:justify-start gap-4">
                <span className="text-surface-500 w-32 font-normal">Applied on</span>
                <span className="text-surface-900 font-normal">
                  {candidate.appliedOn || "16 Nov 2026"}
                </span>
              </div>
              <div className="flex justify-between sm:justify-start gap-4">
                <span className="text-surface-500 w-32 font-normal">Candidate source</span>
                <span className="text-surface-900 font-normal">{candidate.source || "Naukri"}</span>
              </div>
              <div className="flex justify-between sm:justify-start gap-4">
                <span className="text-surface-500 w-32 font-normal">Email address</span>
                <span className="text-surface-900 font-normal">
                  {candidate.email || "candidate@example.com"}
                </span>
              </div>
              <div className="flex justify-between sm:justify-start gap-4">
                <span className="text-surface-500 w-32 font-normal">Contact phone</span>
                <span className="text-surface-900 font-normal">
                  {candidate.phone || "+91 98765 43210"}
                </span>
              </div>
              <div className="flex justify-between sm:justify-start gap-4">
                <span className="text-surface-500 w-32 font-normal">Current company</span>
                <span className="text-surface-900 font-normal">
                  {candidate.currentCompany || "Zomato"}
                </span>
              </div>
              <div className="flex justify-between sm:justify-start gap-4">
                <span className="text-surface-500 w-32 font-normal">Notice period</span>
                <span className="text-surface-900 font-normal">
                  {candidate.noticePeriod || "30 days"}
                </span>
              </div>
              <div className="flex justify-between sm:justify-start gap-4 items-center">
                <span className="text-surface-500 w-32 font-normal">Expected CTC</span>
                <div className="flex items-center gap-2">
                  <span className="text-surface-900 font-bold">
                    {candidate.expectedCtc || "₹25 LPA"}
                  </span>
                  <span className="bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 rounded font-semibold border border-amber-200">
                    HR & Admin Only
                  </span>
                </div>
              </div>
              <div className="flex justify-between sm:justify-start gap-4 items-center">
                <span className="text-surface-500 w-32 font-normal">Current CTC</span>
                <span className="text-surface-900 font-semibold">
                  {candidate.currentCtc || "₹17 LPA"}
                </span>
              </div>
            </div>
          </Card>

          {/* Card: Screening answers */}
          <Card className="p-6 border border-border rounded-xl bg-white space-y-3.5">
            <h2 className="text-base font-bold text-surface-900">Screening Answers</h2>
            <div className="space-y-3 text-xs">
              {candidate.screeningAnswers && candidate.screeningAnswers.length > 0 ? (
                candidate.screeningAnswers.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-surface-50 border border-border/70 space-y-1"
                  >
                    <p className="text-surface-600 font-medium">{item.question}</p>
                    <p className="font-bold text-surface-900">{item.answer}</p>
                  </div>
                ))
              ) : (
                <div className="p-3 rounded-lg bg-surface-50 text-xs">
                  <p className="text-surface-600 font-medium">Notice period &le; 30 days?</p>
                  <p className="font-bold text-surface-900 mt-1">Yes</p>
                </div>
              )}
            </div>
          </Card>

          {/* Card: Notes */}
          <Card className="p-6 border border-border rounded-xl bg-white space-y-3">
            <div>
              <h2 className="text-base font-bold text-surface-900">Internal Candidate Notes</h2>
              <p className="text-xs text-surface-500 mt-0.5 font-normal">
                Private notes visible exclusively to HR and hiring managers
              </p>
            </div>
            <div className="space-y-3">
              <textarea
                rows={3}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Write an internal assessment, interview remarks, or background check notes..."
                className="w-full rounded-xl border border-border p-3 text-xs text-surface-900 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
              />
              <div className="flex justify-end">
                <Button
                  variant="primary"
                  size="sm"
                  className="text-xs font-semibold cursor-pointer"
                  onClick={handleSaveNote}
                >
                  Save Note
                </Button>
              </div>
            </div>

            {notesList.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-border">
                {notesList.map((n) => (
                  <div
                    key={n.id}
                    className="p-3 rounded-xl bg-surface-50 border border-border text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-surface-500 text-[11px]">
                      <span className="font-semibold text-surface-800">{n.author}</span>
                      <span>{n.timestamp}</span>
                    </div>
                    <p className="text-surface-700">{n.text}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right Column (col-span-1) */}
        <div className="space-y-6">
          {/* Card: Resume preview */}
          <Card className="p-6 border border-border rounded-xl bg-white space-y-3.5">
            <h2 className="text-base font-bold text-surface-900">Candidate Resume</h2>
            <div className="border border-dashed border-border rounded-xl h-48 bg-surface-50/50 flex flex-col items-center justify-center p-4 text-center">
              <FileText className="w-8 h-8 text-surface-400 mb-2" />
              <span className="text-xs font-semibold text-surface-700">
                {candidate.resumeFileName || "Candidate_Resume.pdf"}
              </span>
              <span className="text-[11px] text-surface-400 mt-0.5">Secure S3 Document</span>
            </div>
            <div className="flex items-center justify-between pt-1 text-xs">
              <span className="text-surface-500 font-normal">PDF &bull; 1.4 MB</span>
              <button
                type="button"
                onClick={() => alert("Downloading resume from secure S3 bucket...")}
                className="inline-flex items-center gap-1 text-brand font-semibold hover:underline cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
            </div>
          </Card>

          {/* Card: Activity Timeline */}
          <Card className="p-6 border border-border rounded-xl bg-white space-y-3.5">
            <h2 className="text-base font-bold text-surface-900">Application Timeline</h2>
            <div className="space-y-3 text-xs pl-2 border-l-2 border-border ml-2">
              {candidate.activities && candidate.activities.length > 0 ? (
                candidate.activities.map((act, idx) => (
                  <div key={idx} className="relative pl-4 space-y-0.5">
                    <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-brand ring-4 ring-white" />
                    <p className="text-surface-900 font-medium">{act.title}</p>
                    <p className="text-[11px] text-surface-400">{act.timestamp}</p>
                  </div>
                ))
              ) : (
                <div className="relative pl-4 space-y-0.5">
                  <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-brand ring-4 ring-white" />
                  <p className="text-surface-900 font-medium">Application received</p>
                  <p className="text-[11px] text-surface-400">16 Nov 2026, 3:00 pm</p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
