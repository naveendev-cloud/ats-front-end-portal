"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useGenerateJobDescriptionMutation } from "@/store/api/jobsApi";
import { useGetRequisitionsQuery } from "@/store/api/requisitionsApi";
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  DollarSign,
  FileText,
  HelpCircle,
  Layers,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const DEPARTMENTS = [
  "Engineering",
  "Product",
  "Design",
  "Marketing",
  "Sales",
  "Operations",
  "Human Resources",
  "Finance",
];

const WORKPLACE_TYPES = [
  { value: "Remote", label: "Remote (Work from Anywhere)" },
  { value: "Hybrid", label: "Hybrid (2-3 days office)" },
  { value: "On-site", label: "On-site (Office based)" },
];

const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Internship"];

const HIRING_MANAGERS = [
  { id: "hm-1", name: "Vikram Malhotra", role: "Engineering Lead" },
  { id: "hm-2", name: "Aditi Sen", role: "Frontend Architect" },
  { id: "hm-3", name: "Sameer Kapoor", role: "Design Director" },
  { id: "hm-4", name: "Naveen Sharma", role: "VP Engineering" },
  { id: "hm-5", name: "Pooja Verma", role: "HR & Talent Head" },
];

export default function AddJobModal({ isOpen, onClose, onAddJob, initialRequisitionId = "" }) {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("basic"); // basic | compensation | description | screening
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [generateJdMutation, { isLoading: isGeneratingJd }] = useGenerateJobDescriptionMutation();

  const handleGenerateJd = async () => {
    if (!form.title.trim()) {
      setActiveTab("basic");
      setSubmitError("Enter a Job Title first to draft a description.");
      return;
    }
    setSubmitError("");
    try {
      const res = await generateJdMutation({
        title: form.title.trim(),
        category: form.category,
        location: form.workplaceType === "Remote" ? "Remote" : form.location,
        employmentType: form.type,
        minExp: Number.parseInt(form.minExp, 10) || 2,
        maxExp: Number.parseInt(form.maxExp, 10) || 5,
        mustHaveSkills: form.mustHaveSkills,
        goodToHaveSkills: form.goodToHaveSkills,
      }).unwrap();
      if (res?.description) {
        setForm((prev) => ({ ...prev, description: res.description }));
      }
    } catch (err) {
      setSubmitError(err?.data?.error?.message || "Failed to generate job description.");
    }
  };
  const { data: approvedRequisitions = [] } = useGetRequisitionsQuery(
    { status: "approved" },
    { skip: !isOpen },
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  // Form State
  const [form, setForm] = useState({
    requisitionId: initialRequisitionId || "",
    title: "",
    category: "Engineering",
    workplaceType: "Remote",
    location: "Remote",
    type: "Full-time",
    openings: 1,
    hiringManager: "Vikram Malhotra (Engineering Lead)",
    priority: "Normal", // Normal, High, Urgent

    // Experience & Compensation
    minExp: 3,
    maxExp: 6,
    salaryMinLpa: "12",
    salaryMaxLpa: "18",
    qualification: "B.Tech / B.E / MCA or equivalent",

    // Skills
    mustHaveSkills: ["Node.js", "Express", "TypeScript"],
    goodToHaveSkills: ["Docker", "AWS", "Redis"],
    skillInput: "",
    goodSkillInput: "",

    // Description
    description: "",

    // Screening / Knockout questions
    screeningQuestions: [
      { id: "sq-1", question: "Is your official notice period 30 days or less?", isKnockout: true },
      {
        id: "sq-2",
        question: "Do you have hands-on experience in production environments?",
        isKnockout: false,
      },
    ],
    newQuestionText: "",
    newQuestionKnockout: true,

    // Status
    status: "Active", // Active | Draft
  });

  useEffect(() => {
    if (initialRequisitionId && approvedRequisitions.length > 0) {
      const matched = approvedRequisitions.find((r) => r.id === initialRequisitionId);
      if (matched) {
        setForm((prev) => ({
          ...prev,
          requisitionId: matched.id,
          title: prev.title || matched.title,
          category: matched.departmentName || prev.category,
          openings: matched.openings || prev.openings,
        }));
      }
    }
  }, [initialRequisitionId, approvedRequisitions]);

  if (!isOpen || !mounted) return null;

  // Add must-have skill
  const handleAddMustSkill = () => {
    const val = form.skillInput.trim();
    if (!val || form.mustHaveSkills.includes(val)) return;
    setForm({
      ...form,
      mustHaveSkills: [...form.mustHaveSkills, val],
      skillInput: "",
    });
  };

  const handleRemoveMustSkill = (skill) => {
    setForm({
      ...form,
      mustHaveSkills: form.mustHaveSkills.filter((s) => s !== skill),
    });
  };

  // Add good-to-have skill
  const handleAddGoodSkill = () => {
    const val = form.goodSkillInput.trim();
    if (!val || form.goodToHaveSkills.includes(val)) return;
    setForm({
      ...form,
      goodToHaveSkills: [...form.goodToHaveSkills, val],
      goodSkillInput: "",
    });
  };

  const handleRemoveGoodSkill = (skill) => {
    setForm({
      ...form,
      goodToHaveSkills: form.goodToHaveSkills.filter((s) => s !== skill),
    });
  };

  // Add screening question
  const handleAddQuestion = () => {
    if (!form.newQuestionText.trim()) return;
    setForm({
      ...form,
      screeningQuestions: [
        ...form.screeningQuestions,
        {
          id: `sq-${Date.now()}`,
          question: form.newQuestionText.trim(),
          isKnockout: form.newQuestionKnockout,
        },
      ],
      newQuestionText: "",
      newQuestionKnockout: true,
    });
  };

  const handleRemoveQuestion = (id) => {
    setForm({
      ...form,
      screeningQuestions: form.screeningQuestions.filter((q) => q.id !== id),
    });
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setActiveTab("basic");
      setSubmitError("Job title is required.");
      return;
    }

    setSubmitError("");
    setIsSubmitting(true);

    const newJob = {
      requisitionId: form.requisitionId || undefined,
      title: form.title.trim(),
      category: form.category,
      workplaceType: form.workplaceType,
      location:
        form.workplaceType === "Remote" ? "Remote" : `${form.location} (${form.workplaceType})`,
      employmentType: form.type,
      openings: Number.parseInt(form.openings, 10) || 1,
      status: form.status,
      minExp: Number.parseInt(form.minExp, 10) || 0,
      maxExp: Number.parseInt(form.maxExp, 10) || 0,
      salaryMinLpa: form.salaryMinLpa,
      salaryMaxLpa: form.salaryMaxLpa,
      hiringManager: form.hiringManager,
      mustHaveSkills: form.mustHaveSkills,
      goodToHaveSkills: form.goodToHaveSkills,
      description:
        form.description ||
        `We are hiring a ${form.title} to join our ${form.category} team. You will collaborate on core product features and architecture.`,
      screeningQuestions: form.screeningQuestions,
    };

    try {
      await onAddJob(newJob);
      onClose();
    } catch (err) {
      setSubmitError(
        err?.data?.error?.message || err?.message || "Failed to create job requisition",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Create Job Requisition</h2>
              <p className="text-xs text-slate-500">
                Configure role parameters, compensation bands, required skills, and knockout rules.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 px-6 border-b border-slate-200/80 bg-white overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab("basic")}
            className={`py-3 px-3 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === "basic"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            1. Role & Workspace
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("compensation")}
            className={`py-3 px-3 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === "compensation"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            2. Exp & Compensation
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("skills")}
            className={`py-3 px-3 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === "skills"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            3. Skills & Stack
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("description")}
            className={`py-3 px-3 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === "description"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            4. Description
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("screening")}
            className={`py-3 px-3 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === "screening"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            5. Knockout questions
            {form.screeningQuestions.length > 0 && (
              <span className="ml-1 px-2 py-0.5 rounded-md bg-brand-50 text-xs text-blue-600 font-medium font-mono tabular-nums">
                {form.screeningQuestions.length}
              </span>
            )}
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* TAB 1: BASIC DETAILS */}
          {activeTab === "basic" && (
            <div className="space-y-4">
              {approvedRequisitions.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-slate-900 mb-1">
                    Link Approved Requisition (Optional)
                  </label>
                  <select
                    value={form.requisitionId}
                    onChange={(e) => {
                      const reqId = e.target.value;
                      const selected = approvedRequisitions.find((r) => r.id === reqId);
                      setForm({
                        ...form,
                        requisitionId: reqId,
                        ...(selected
                          ? {
                              title: selected.title,
                              category: selected.departmentName || form.category,
                              openings: selected.openings || form.openings,
                            }
                          : {}),
                      });
                    }}
                    className="w-full text-xs rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-blue-600"
                  >
                    <option value="">Create standalone job (no linked requisition)</option>
                    {approvedRequisitions.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title} — {r.departmentName} ({r.openings} openings)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-900 mb-1">
                  Job Position Title <span className="text-rose-500">*</span>
                </label>
                <Input
                  required
                  placeholder="e.g. Senior Backend Engineer (Node.js)"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-900 mb-1">
                    Department / Vertical <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full text-xs rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-blue-600"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-900 mb-1">
                    Workplace Arrangement
                  </label>
                  <select
                    value={form.workplaceType}
                    onChange={(e) => setForm({ ...form, workplaceType: e.target.value })}
                    className="w-full text-xs rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-blue-600"
                  >
                    {WORKPLACE_TYPES.map((wp) => (
                      <option key={wp.value} value={wp.value}>
                        {wp.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-900 mb-1">
                    Office Location
                  </label>
                  <Input
                    placeholder="e.g. Mohali / Chandigarh / Remote"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-900 mb-1">
                    Employment Type
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full text-xs rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-blue-600"
                  >
                    {EMPLOYMENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-900 mb-1">
                    Open Vacancies
                  </label>
                  <Input
                    type="number"
                    min="1"
                    value={form.openings}
                    onChange={(e) => setForm({ ...form, openings: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-900 mb-1">
                    Hiring Manager / Team Lead
                  </label>
                  <select
                    value={form.hiringManager}
                    onChange={(e) => setForm({ ...form, hiringManager: e.target.value })}
                    className="w-full text-xs rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-blue-600"
                  >
                    {HIRING_MANAGERS.map((hm) => (
                      <option key={hm.id} value={`${hm.name} (${hm.role})`}>
                        {hm.name} ({hm.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-900 mb-1">
                    Hiring Priority
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full text-xs rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-blue-600"
                  >
                    <option value="Normal">Normal Priority</option>
                    <option value="High">High Priority</option>
                    <option value="Urgent">Urgent / Fast-Track</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: COMPENSATION & EXPERIENCE */}
          {activeTab === "compensation" && (
            <div className="space-y-4">
              <div className="rounded-xl bg-amber-50/60 border border-amber-200/60 p-3 text-xs text-amber-900 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>ATS Privacy Guardrail:</strong> Salary band information is strictly
                  restricted to HR and Admins only. Hiring managers and interviewers will never see
                  candidate CTCs.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-900 mb-1">
                    Min Experience (Years)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="3"
                    value={form.minExp}
                    onChange={(e) => setForm({ ...form, minExp: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-900 mb-1">
                    Max Experience (Years)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="7"
                    value={form.maxExp}
                    onChange={(e) => setForm({ ...form, maxExp: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-900 mb-1">
                    Min Budget / CTC (₹ LPA)
                  </label>
                  <Input
                    placeholder="e.g. 15"
                    value={form.salaryMinLpa}
                    onChange={(e) => setForm({ ...form, salaryMinLpa: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-900 mb-1">
                    Max Budget / CTC (₹ LPA)
                  </label>
                  <Input
                    placeholder="e.g. 24"
                    value={form.salaryMaxLpa}
                    onChange={(e) => setForm({ ...form, salaryMaxLpa: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-900 mb-1">
                  Education / Minimum Qualification
                </label>
                <Input
                  placeholder="e.g. B.Tech / B.E / MCA / Any Graduate"
                  value={form.qualification}
                  onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                />
              </div>
            </div>
          )}

          {/* TAB 3: SKILLS & STACK */}
          {activeTab === "skills" && (
            <div className="space-y-5">
              {/* Must-have skills */}
              <div>
                <label className="block text-xs font-semibold text-slate-900 mb-1">
                  Must-have skills <span className="text-rose-500">*</span>
                  <span className="text-xs font-normal text-slate-500 ml-1.5">
                    (Candidates without these will be flagged for review)
                  </span>
                </label>
                <div className="flex gap-2 mb-2">
                  <Input
                    placeholder="Type skill & press Add (e.g. Node.js, Express, MySQL)"
                    value={form.skillInput}
                    onChange={(e) => setForm({ ...form, skillInput: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddMustSkill();
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddMustSkill}
                    className="shrink-0"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1.5 min-h-[36px] p-2 bg-slate-50 rounded-xl border border-slate-200/80">
                  {form.mustHaveSkills.length === 0 ? (
                    <span className="text-xs text-slate-400">No must-have skills added yet.</span>
                  ) : (
                    form.mustHaveSkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-50 text-blue-600 text-xs font-medium border border-blue-600/20"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemoveMustSkill(skill)}
                          className="hover:text-rose-600 transition-colors ml-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>

              {/* Good-to-have skills */}
              <div>
                <label className="block text-xs font-semibold text-slate-900 mb-1">
                  Good-to-have skills
                  <span className="text-xs font-normal text-slate-500 ml-1.5">
                    (Bonus points for candidates possessing these)
                  </span>
                </label>
                <div className="flex gap-2 mb-2">
                  <Input
                    placeholder="Type bonus skill & press Add (e.g. Docker, Redis, Kafka)"
                    value={form.goodSkillInput}
                    onChange={(e) => setForm({ ...form, goodSkillInput: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddGoodSkill();
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddGoodSkill}
                    className="shrink-0"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1.5 min-h-[36px] p-2 bg-slate-50 rounded-xl border border-slate-200/80">
                  {form.goodToHaveSkills.length === 0 ? (
                    <span className="text-xs text-slate-400">No bonus skills added yet.</span>
                  ) : (
                    form.goodToHaveSkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemoveGoodSkill(skill)}
                          className="hover:text-rose-600 transition-colors ml-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: JOB DESCRIPTION */}
          {activeTab === "description" && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-900">
                    Role Overview &amp; Responsibilities
                  </label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleGenerateJd}
                    isLoading={isGeneratingJd}
                    className="text-xs font-medium text-blue-700 border-blue-200 hover:bg-blue-50"
                  >
                    {isGeneratingJd ? "Drafting..." : "Draft with AI"}
                  </Button>
                </div>
                <textarea
                  rows={8}
                  placeholder="Describe key responsibilities, day-to-day impact, engineering standards, and team structure..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full text-xs rounded-xl border border-slate-200/80 bg-white p-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-blue-600 font-mono"
                />
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs text-slate-600">
                <span className="font-semibold text-slate-900">Careers Portal Preview:</span> This
                description will be publicly visible to applicants on the careers portal at{" "}
                <code className="text-blue-600 font-mono">/careers</code>.
              </div>
            </div>
          )}

          {/* TAB 5: SCREENING & KNOCKOUT QUESTIONS */}
          {activeTab === "screening" && (
            <div className="space-y-4">
              <div className="rounded-xl bg-blue-50/60 border border-blue-200/60 p-3 text-xs text-blue-900 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  <strong>ATS Knockout Policy:</strong> Questions marked as <em>Knockout</em> will
                  flag unqualified candidates directly on the pipeline board without auto-rejecting
                  them, allowing HR to make the final determination.
                </span>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-900">
                  Current Application Questions ({form.screeningQuestions.length})
                </label>
                {form.screeningQuestions.map((q, idx) => (
                  <div
                    key={q.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-200/80 bg-white shadow-2xs gap-3"
                  >
                    <div className="flex items-center gap-2 flex-1">
                      <span className="w-5 h-5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium font-mono tabular-nums flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-xs text-slate-900 font-medium">{q.question}</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {q.isKnockout ? (
                        <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 text-xs font-medium border border-rose-200/60">
                          Knockout flag
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs font-medium border border-slate-200/80/50">
                          Informational
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveQuestion(q.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add New Question Bar */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
                <label className="block text-xs font-semibold text-slate-900">
                  Add screening question
                </label>
                <Input
                  placeholder="e.g. Do you have experience with Redis caching in production?"
                  value={form.newQuestionText}
                  onChange={(e) => setForm({ ...form, newQuestionText: e.target.value })}
                />
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 select-none">
                    <input
                      type="checkbox"
                      checked={form.newQuestionKnockout}
                      onChange={(e) => setForm({ ...form, newQuestionKnockout: e.target.checked })}
                      className="rounded text-blue-600 focus:ring-brand"
                    />
                    <span>Mark as Knockout Question (Flags non-conforming applications)</span>
                  </label>
                  <Button type="button" variant="outline" size="sm" onClick={handleAddQuestion}>
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    Add Question
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Publication Status & Action Footer inside scroll or sticky */}
          <div className="pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">Initial Status:</span>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="text-xs rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5 text-slate-900 font-semibold"
              >
                <option value="Active">Active & Published</option>
                <option value="Draft">Save as Internal Draft</option>
              </select>
            </div>

            {submitError && <p className="text-xs text-rose-600 font-medium">{submitError}</p>}

            <div className="flex items-center gap-2 justify-end">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={isSubmitting}
                className="font-semibold shadow-xs"
              >
                {isSubmitting ? "Creating..." : "Create Job Requisition"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
