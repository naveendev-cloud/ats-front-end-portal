"use client";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { ROUTES } from "@/constants/routes.constant";
import Link from "next/link";
import { useState } from "react";

export default function CandidateDetailPage() {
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
    phone: "[PHONE]",
    currentCompany: "[COMPANY]",
    noticePeriod: "Up to 30 days",
    expectedCtc: "[AMOUNT]",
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
      {/* Breadcrumbs matching PDF Page 4 */}
      <nav className="text-xs text-surface-500 flex items-center gap-1.5 font-normal">
        <Link href={ROUTES.JOBS} className="underline hover:text-surface-900">
          Jobs
        </Link>
        <span>/</span>
        <Link href={ROUTES.JOBS} className="underline hover:text-surface-900">
          Senior Node.js developer
        </Link>
        <span>/</span>
        <span className="text-surface-900">{candidate.name}</span>
      </nav>

      {/* Candidate Header Row matching PDF Page 4 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-full bg-brand-50 text-brand font-bold flex items-center justify-center text-sm shrink-0 border border-brand-200">
            RM
          </div>
          <div>
            <h1 className="text-2xl font-bold text-surface-900 leading-tight">{candidate.name}</h1>
            <div className="flex items-center gap-2 text-xs text-surface-500 mt-1">
              <span>
                {candidate.role} · {candidate.experience}
              </span>
              <span className="bg-surface-100 text-surface-700 px-2.5 py-0.5 rounded text-xs">
                {candidate.stage}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons matching PDF Page 4 */}
        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="md"
            className="border-border text-surface-900 text-xs px-4 py-2 rounded-lg font-medium hover:bg-surface-50"
          >
            Reject
          </Button>
          <Button
            variant="outline"
            size="md"
            className="border-border text-surface-900 text-xs px-4 py-2 rounded-lg font-medium hover:bg-surface-50"
          >
            Move to Screening
          </Button>
          <Button variant="primary" size="md" className="text-xs px-4 py-2 rounded-lg font-medium">
            Schedule interview
          </Button>
        </div>
      </div>

      {/* Tabs Row matching PDF Page 4 */}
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

      {/* 2-Column Grid matching PDF Page 4 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (col-span-2) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card: Application */}
          <Card className="p-6 border border-border rounded-xl bg-white space-y-4">
            <h2 className="text-base font-bold text-surface-900">Application</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3.5 gap-x-6 text-xs">
              <div className="flex justify-between sm:justify-start gap-4">
                <span className="text-surface-500 w-32 font-normal">Applied on</span>
                <span className="text-surface-900 font-normal">{candidate.appliedOn}</span>
              </div>
              <div className="flex justify-between sm:justify-start gap-4">
                <span className="text-surface-500 w-32 font-normal">Source</span>
                <span className="text-surface-900 font-normal">{candidate.source}</span>
              </div>
              <div className="flex justify-between sm:justify-start gap-4">
                <span className="text-surface-500 w-32 font-normal">Email</span>
                <span className="text-surface-900 font-normal">{candidate.email}</span>
              </div>
              <div className="flex justify-between sm:justify-start gap-4">
                <span className="text-surface-500 w-32 font-normal">Phone</span>
                <span className="text-surface-900 font-normal">{candidate.phone}</span>
              </div>
              <div className="flex justify-between sm:justify-start gap-4">
                <span className="text-surface-500 w-32 font-normal">Current company</span>
                <span className="text-surface-900 font-normal">{candidate.currentCompany}</span>
              </div>
              <div className="flex justify-between sm:justify-start gap-4">
                <span className="text-surface-500 w-32 font-normal">Notice period</span>
                <span className="text-surface-900 font-normal">{candidate.noticePeriod}</span>
              </div>
              <div className="flex justify-between sm:justify-start gap-4 items-center">
                <span className="text-surface-500 w-32 font-normal">Expected CTC</span>
                <div className="flex items-center gap-2">
                  <span className="text-surface-900 font-normal">{candidate.expectedCtc}</span>
                  <span className="bg-surface-100 text-surface-500 text-[11px] px-2 py-0.5 rounded">
                    HR only
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Card: Screening answers */}
          <Card className="p-6 border border-border rounded-xl bg-white space-y-3.5">
            <h2 className="text-base font-bold text-surface-900">Screening answers</h2>
            <div className="space-y-3 text-xs">
              {candidate.screeningAnswers.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <p className="text-surface-600 font-normal">{item.question}</p>
                  <p className="font-bold text-surface-900">{item.answer}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Card: Notes */}
          <Card className="p-6 border border-border rounded-xl bg-white space-y-3">
            <div>
              <h2 className="text-base font-bold text-surface-900">Notes</h2>
              <p className="text-xs text-surface-500 mt-0.5 font-normal">Add a note</p>
            </div>
            <div className="space-y-3">
              <textarea
                rows={4}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Only HR and the hiring manager can see notes"
                className="w-full rounded-lg border border-border p-3 text-xs text-surface-900 placeholder:text-surface-400 focus:outline-none focus:ring-1 focus:ring-brand"
              />
              <Button
                variant="outline"
                size="sm"
                className="border-border text-surface-900 text-xs px-3.5 py-1.5 rounded-lg font-normal hover:bg-surface-50"
                onClick={() => {
                  if (noteText.trim()) {
                    alert("Note saved.");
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
          {/* Card: Resume preview */}
          <Card className="p-6 border border-border rounded-xl bg-white space-y-3.5">
            <h2 className="text-base font-bold text-surface-900">Resume</h2>
            <div className="border border-dashed border-border rounded-xl h-48 bg-surface-50/50 flex items-center justify-center text-xs text-surface-400 font-normal">
              Resume preview
            </div>
            <div className="flex items-center justify-between pt-1 text-xs">
              <span className="text-surface-900 font-normal">{candidate.resumeFileName}</span>
              <button
                type="button"
                onClick={() => alert("Downloading resume...")}
                className="text-brand font-medium hover:underline cursor-pointer"
              >
                Download
              </button>
            </div>
          </Card>

          {/* Card: Activity */}
          <Card className="p-6 border border-border rounded-xl bg-white space-y-3.5">
            <h2 className="text-base font-bold text-surface-900">Activity</h2>
            <div className="space-y-3.5 text-xs">
              {candidate.activities.map((act, idx) => (
                <div key={idx} className="space-y-0.5">
                  <p className="text-surface-900 font-normal">{act.title}</p>
                  <p className="text-[11px] text-surface-400">{act.timestamp}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
