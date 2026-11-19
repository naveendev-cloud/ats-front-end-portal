"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { canViewCTC } from "@/constants/permissions.constant";
import { ROUTES } from "@/constants/routes.constant";
import { selectCurrentRole } from "@/store/slices/authSlice";
import { Download, FileText } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useSelector } from "react-redux";

export default function CandidateDetailPage() {
  const role = useSelector(selectCurrentRole);
  const isHR = canViewCTC(role);

  const [activeTab, setActiveTab] = useState("Overview");
  const [noteText, setNoteText] = useState("");

  const candidate = {
    name: "Rohan Mehta",
    role: "Backend developer",
    experience: "4 yrs",
    stage: "Applied",
    appliedOn: "18 Nov 2026",
    source: "LinkedIn",
    email: "rohan.mehta@example.com",
    phone: "+91 98765 43210",
    currentCompany: "Suffescom Partner",
    noticePeriod: "Up to 30 days",
    expectedCtc: isHR ? "₹ 20,00,000" : "[AMOUNT]",
    resumeFileName: "Rohan_Mehta_Resume.pdf",
    screeningAnswers: [
      {
        question: "Do you have 3 or more years of Node.js experience?",
        answer: "Yes",
      },
      {
        question: "Can you join within 30 days?",
        answer: "Yes",
      },
    ],
    activities: [
      {
        title: "Application received through LinkedIn",
        timestamp: "18 Nov 2026, 4:12 pm",
      },
      {
        title: "Confirmation email sent to candidate",
        timestamp: "18 Nov 2026, 4:12 pm",
      },
      {
        title: "Added to Applied stage",
        timestamp: "18 Nov 2026, 4:12 pm",
      },
    ],
  };

  const tabs = ["Overview", "Resume", "Interviews", "Notes", "Activity"];

  return (
    <div className="space-y-6">
      {/* Breadcrumbs matching PDF page 4 */}
      <nav className="text-xs text-surface-500 flex items-center gap-2">
        <Link href={ROUTES.JOBS} className="hover:text-surface-900">
          Jobs
        </Link>
        <span>/</span>
        <Link href={ROUTES.JOBS} className="hover:text-surface-900">
          Senior Node.js developer
        </Link>
        <span>/</span>
        <span className="text-surface-900 font-semibold">{candidate.name}</span>
      </nav>

      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-full bg-brand-100 text-brand font-bold flex items-center justify-center text-sm shrink-0">
            RM
          </div>
          <div>
            <h1 className="text-2xl font-bold text-surface-900 leading-tight">{candidate.name}</h1>
            <div className="flex items-center gap-2 text-xs text-surface-500 mt-1">
              <span>
                {candidate.role} · {candidate.experience}
              </span>
              <Badge variant="neutral" size="sm">
                {candidate.stage}
              </Badge>
            </div>
          </div>
        </div>

        {/* Action Buttons matching PDF page 4 */}
        <div className="flex items-center gap-2.5">
          <Button variant="outline" size="md">
            Reject
          </Button>
          <Button variant="outline" size="md">
            Move to Screening
          </Button>
          <Button variant="primary" size="md">
            Schedule interview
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
            className={`pb-3 font-medium transition-colors cursor-pointer ${
              activeTab === tab
                ? "border-b-2 border-brand text-surface-900 font-semibold"
                : "text-surface-500 hover:text-surface-800"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* 2-Column Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (col-span-2) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card 1: Application Details */}
          <Card className="p-6 space-y-4">
            <h2 className="text-sm font-bold text-surface-900">Application</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6 text-xs">
              <div className="flex justify-between sm:justify-start gap-4">
                <span className="text-surface-400 w-28">Applied on</span>
                <span className="text-surface-900 font-medium">{candidate.appliedOn}</span>
              </div>
              <div className="flex justify-between sm:justify-start gap-4">
                <span className="text-surface-400 w-28">Source</span>
                <span className="text-surface-900 font-medium">{candidate.source}</span>
              </div>
              <div className="flex justify-between sm:justify-start gap-4">
                <span className="text-surface-400 w-28">Email</span>
                <span className="text-surface-900 font-medium">{candidate.email}</span>
              </div>
              <div className="flex justify-between sm:justify-start gap-4">
                <span className="text-surface-400 w-28">Phone</span>
                <span className="text-surface-900 font-medium">{candidate.phone}</span>
              </div>
              <div className="flex justify-between sm:justify-start gap-4">
                <span className="text-surface-400 w-28">Current company</span>
                <span className="text-surface-900 font-medium">{candidate.currentCompany}</span>
              </div>
              <div className="flex justify-between sm:justify-start gap-4">
                <span className="text-surface-400 w-28">Notice period</span>
                <span className="text-surface-900 font-medium">{candidate.noticePeriod}</span>
              </div>
              <div className="flex justify-between sm:justify-start gap-4 items-center">
                <span className="text-surface-400 w-28">Expected CTC</span>
                <div className="flex items-center gap-2">
                  <span className="text-surface-900 font-medium">{candidate.expectedCtc}</span>
                  <Badge variant="neutral" size="sm">
                    HR only
                  </Badge>
                </div>
              </div>
            </div>
          </Card>

          {/* Card 2: Screening Answers */}
          <Card className="p-6 space-y-3.5">
            <h2 className="text-sm font-bold text-surface-900">Screening answers</h2>
            <div className="space-y-3 text-xs">
              {candidate.screeningAnswers.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <p className="text-surface-600">{item.question}</p>
                  <p className="font-semibold text-surface-900">{item.answer}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Card 3: Notes */}
          <Card className="p-6 space-y-3.5">
            <div>
              <h2 className="text-sm font-bold text-surface-900">Notes</h2>
              <p className="text-xs text-surface-400 mt-0.5">Add a note</p>
            </div>
            <div className="space-y-3">
              <textarea
                rows={3}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Only HR and the hiring manager can see notes"
                className="w-full rounded-lg border border-border p-3 text-xs text-surface-900 placeholder:text-surface-400 focus:outline-none focus:ring-1 focus:ring-brand"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (noteText.trim()) {
                    alert("Note saved successfully.");
                    setNoteText("");
                  }
                }}
              >
                Save note
              </Button>
            </div>
          </Card>
        </div>

        {/* Right Column (col-span-1) */}
        <div className="space-y-6">
          {/* Resume Preview Card matching PDF page 4 */}
          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-bold text-surface-900">Resume</h2>
            <div className="border border-dashed border-border rounded-xl h-48 bg-surface-50 flex items-center justify-center text-xs text-surface-400">
              Resume preview
            </div>
            <div className="flex items-center justify-between pt-1 text-xs">
              <span className="font-medium text-surface-800">{candidate.resumeFileName}</span>
              <button
                type="button"
                onClick={() => alert("Downloading resume...")}
                className="text-brand font-semibold hover:underline cursor-pointer"
              >
                Download
              </button>
            </div>
          </Card>

          {/* Activity Append-Only Audit Card */}
          <Card className="p-5 space-y-3">
            <h2 className="text-sm font-bold text-surface-900">Activity</h2>
            <div className="space-y-3 text-xs">
              {candidate.activities.map((act, idx) => (
                <div
                  key={idx}
                  className="border-b border-border/60 pb-2.5 last:border-none last:pb-0"
                >
                  <p className="text-surface-900 font-medium leading-snug">{act.title}</p>
                  <p className="text-[11px] text-surface-400 mt-0.5">{act.timestamp}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
