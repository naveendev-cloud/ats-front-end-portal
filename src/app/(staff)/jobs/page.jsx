"use client";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { ROLES } from "@/constants/permissions.constant";
import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const PIPELINE_DATA = [
  {
    id: "applied",
    name: "Applied",
    count: 12,
    moreCount: 9,
    cards: [
      {
        id: "cand-1",
        name: "Rohan Mehta",
        meta: "4 yrs · LinkedIn",
        stageTime: "1 day in stage",
        stageTimeWarning: false,
      },
      {
        id: "cand-2",
        name: "Priya Nair",
        meta: "3 yrs · Referral",
        stageTime: "2 days in stage",
        stageTimeWarning: false,
      },
      {
        id: "cand-3",
        name: "Amit Verma",
        meta: "1 yr · Careers page",
        stageTime: "6 days in stage",
        stageTimeWarning: true,
      },
    ],
  },
  {
    id: "screening",
    name: "Screening",
    count: 5,
    moreCount: 3,
    cards: [
      {
        id: "cand-4",
        name: "Sneha Kapoor",
        meta: "5 yrs · Naukri",
        stageTime: "3 days in stage",
        stageTimeWarning: false,
      },
      {
        id: "cand-5",
        name: "Karan Singh",
        meta: "4 yrs · LinkedIn",
        stageTime: "4 days in stage",
        stageTimeWarning: false,
      },
    ],
  },
  {
    id: "tech_round",
    name: "Tech round",
    count: 2,
    moreCount: 0,
    cards: [
      {
        id: "cand-6",
        name: "Neha Gupta",
        meta: "6 yrs · Referral",
        badge: {
          text: "Interview Fri 10:30",
          className: "bg-brand-50 text-brand",
        },
      },
      {
        id: "cand-7",
        name: "Dev Malhotra",
        meta: "5 yrs · Careers page",
        badge: {
          text: "Feedback pending",
          className: "bg-amber-50 text-amber-700",
        },
      },
    ],
  },
  {
    id: "hr_round",
    name: "HR round",
    count: 1,
    moreCount: 0,
    cards: [
      {
        id: "cand-8",
        name: "Vikram Rao",
        meta: "5 yrs · LinkedIn",
        badge: {
          text: "Tech feedback in",
          className: "bg-emerald-50 text-emerald-700",
        },
      },
    ],
  },
  {
    id: "offer",
    name: "Offer",
    count: 1,
    moreCount: 0,
    cards: [
      {
        id: "cand-9",
        name: "Anjali Sharma",
        meta: "7 yrs · Referral",
        badge: {
          text: "Awaiting approval",
          className: "bg-amber-50 text-amber-700",
        },
      },
    ],
  },
];

export default function PipelineBoardPage() {
  const [search, setSearch] = useState("");
  const [source, setSource] = useState("All sources");
  const [showFilter, setShowFilter] = useState("All candidates");

  return (
    <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.HR, ROLES.HIRING_MANAGER]}>
      <div className="space-y-6">
        {/* Top Header Bar matching PDF Page 3 */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-surface-900 tracking-tight">
              Senior Node.js developer
            </h1>
            <p className="text-xs text-surface-500 mt-1">
              Engineering · Remote · 2 openings · 21 active candidates
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" size="md" onClick={() => alert("Job link copied!")}>
              Copy job link
            </Button>
            <Button variant="primary" size="md">
              Add candidate
            </Button>
          </div>
        </div>

        {/* Filter Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-surface-900 mb-1">
              Search candidates
            </label>
            <Input
              placeholder="Name, skill, or company"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-surface-900 mb-1">Source</label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3.5 py-2 text-sm text-surface-900 focus:outline-none focus:ring-1 focus:ring-brand"
            >
              <option>All sources</option>
              <option>LinkedIn</option>
              <option>Referral</option>
              <option>Careers page</option>
              <option>Naukri</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-surface-900 mb-1">Show</label>
            <select
              value={showFilter}
              onChange={(e) => setShowFilter(e.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3.5 py-2 text-sm text-surface-900 focus:outline-none focus:ring-1 focus:ring-brand"
            >
              <option>All candidates</option>
              <option>Needs action</option>
              <option>Interviews scheduled</option>
            </select>
          </div>
        </div>

        {/* Kanban Columns matching PDF Page 3 */}
        <div className="flex gap-4 overflow-x-auto pb-6 items-start">
          {PIPELINE_DATA.map((col) => (
            <div key={col.id} className="w-60 shrink-0 bg-surface-100 rounded-xl p-3 space-y-3">
              {/* Column Header */}
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-surface-900">{col.name}</span>
                <span className="text-xs font-medium text-surface-500 bg-white px-2 py-0.5 rounded-full shadow-2xs">
                  {col.count}
                </span>
              </div>

              {/* Cards in Column */}
              <div className="space-y-2.5">
                {col.cards.map((card) => (
                  <Link
                    key={card.id}
                    href={`/candidates/${card.id}`}
                    className="block bg-white rounded-lg p-3.5 border border-border/80 shadow-2xs hover:border-surface-400 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-bold text-surface-900 leading-tight">
                        {card.name}
                      </span>
                      <button
                        type="button"
                        className="text-surface-400 hover:text-surface-700 p-0.5 rounded cursor-pointer"
                        onClick={(e) => {
                          e.preventDefault();
                        }}
                        aria-label="Candidate options"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-xs text-surface-500 mt-1">{card.meta}</p>

                    {card.stageTime && (
                      <div className="mt-2">
                        {card.stageTimeWarning ? (
                          <span className="inline-block text-[11px] font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded">
                            {card.stageTime}
                          </span>
                        ) : (
                          <span className="text-[11px] text-surface-400">{card.stageTime}</span>
                        )}
                      </div>
                    )}

                    {card.badge && (
                      <div className="mt-2">
                        <span
                          className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded ${card.badge.className}`}
                        >
                          {card.badge.text}
                        </span>
                      </div>
                    )}
                  </Link>
                ))}
              </div>

              {/* Column Footer: More candidates */}
              {col.moreCount > 0 && (
                <p className="text-[11px] text-surface-400 px-1 pt-1 text-center font-normal">
                  {col.moreCount} more candidates
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </ProtectedRoute>
  );
}
