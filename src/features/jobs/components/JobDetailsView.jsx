"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useUpdateJobMutation } from "@/store/api/jobsApi";
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Check,
  CheckCircle2,
  Edit3,
  HelpCircle,
  Layers,
  MapPin,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Internship"];

export default function JobDetailsView({ job, onBack, onSaved }) {
  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [updateJobMutation, { isLoading: isSaving }] = useUpdateJobMutation();

  // Form State
  const [form, setForm] = useState({
    title: "",
    category: "Engineering",
    location: "Remote",
    workplaceType: "Remote",
    type: "Full-time",
    status: "Active",
    minExp: 3,
    maxExp: 6,
    mustHaveSkills: [],
    goodToHaveSkills: [],
    description: "",
    screeningQuestions: [],
  });

  // Local state for skill inputs
  const [mustSkillInput, setMustSkillInput] = useState("");
  const [goodSkillInput, setGoodSkillInput] = useState("");

  // Local state for adding a new question
  const [newQuestionText, setNewQuestionText] = useState("");
  const [newQuestionType, setNewQuestionType] = useState("yes_no");
  const [newQuestionKnockout, setNewQuestionKnockout] = useState(true);
  const [newQuestionExpected, setNewQuestionExpected] = useState("yes");

  // Sync state when job prop changes
  useEffect(() => {
    if (job) {
      setForm({
        title: job.title || "",
        category: job.category || "Engineering",
        location: job.location || "Remote",
        workplaceType: job.workplaceType || "Remote",
        type: job.type || "Full-time",
        status: job.status || "Active",
        minExp: job.minExp ?? 3,
        maxExp: job.maxExp ?? 6,
        mustHaveSkills: job.mustHaveSkills || [],
        goodToHaveSkills: job.goodToHaveSkills || [],
        description: job.description || "",
        screeningQuestions:
          job.screeningQuestions?.map((q) => ({
            id: q.id,
            question: q.question,
            type: q.type || "yes_no",
            isKnockout: q.is_knockout ?? q.isKnockout ?? false,
            expectedAnswer: q.expected_answer ?? q.expectedAnswer ?? "yes",
          })) || [],
      });
    }
  }, [job]);

  // Skill Handlers
  const handleAddMustSkill = () => {
    const val = mustSkillInput.trim();
    if (!val || form.mustHaveSkills.includes(val)) return;
    setForm((prev) => ({
      ...prev,
      mustHaveSkills: [...prev.mustHaveSkills, val],
    }));
    setMustSkillInput("");
  };

  const handleRemoveMustSkill = (skill) => {
    setForm((prev) => ({
      ...prev,
      mustHaveSkills: prev.mustHaveSkills.filter((s) => s !== skill),
    }));
  };

  const handleAddGoodSkill = () => {
    const val = goodSkillInput.trim();
    if (!val || form.goodToHaveSkills.includes(val)) return;
    setForm((prev) => ({
      ...prev,
      goodToHaveSkills: [...prev.goodToHaveSkills, val],
    }));
    setGoodSkillInput("");
  };

  const handleRemoveGoodSkill = (skill) => {
    setForm((prev) => ({
      ...prev,
      goodToHaveSkills: prev.goodToHaveSkills.filter((s) => s !== skill),
    }));
  };

  // Screening Question Handlers
  const handleAddQuestion = () => {
    if (!newQuestionText.trim()) return;
    const newQ = {
      id: `new-${Date.now()}`,
      question: newQuestionText.trim(),
      type: newQuestionType,
      isKnockout: newQuestionKnockout,
      expectedAnswer: newQuestionType === "yes_no" ? newQuestionExpected : "",
    };

    setForm((prev) => ({
      ...prev,
      screeningQuestions: [...prev.screeningQuestions, newQ],
    }));

    setNewQuestionText("");
    setNewQuestionKnockout(true);
    setNewQuestionExpected("yes");
  };

  const handleRemoveQuestion = (index) => {
    setForm((prev) => ({
      ...prev,
      screeningQuestions: prev.screeningQuestions.filter((_, i) => i !== index),
    }));
  };

  const handleToggleKnockout = (index) => {
    setForm((prev) => {
      const updated = [...prev.screeningQuestions];
      if (updated[index]) {
        updated[index] = {
          ...updated[index],
          isKnockout: !updated[index].isKnockout,
        };
      }
      return { ...prev, screeningQuestions: updated };
    });
  };

  // Submit Update
  const handleSave = async () => {
    if (!form.title.trim()) {
      setSaveError("Job title is required");
      return;
    }
    if (form.minExp > form.maxExp) {
      setSaveError("Minimum experience cannot be greater than maximum experience");
      return;
    }

    setSaveError("");
    try {
      await updateJobMutation({
        id: job.id,
        title: form.title.trim(),
        location: form.location,
        employmentType: form.type,
        minExp: Number(form.minExp),
        maxExp: Number(form.maxExp),
        status: form.status,
        description: form.description,
        mustHaveSkills: form.mustHaveSkills,
        goodToHaveSkills: form.goodToHaveSkills,
        screeningQuestions: form.screeningQuestions.map((q, idx) => ({
          id: q.id,
          question: q.question,
          type: q.type,
          isKnockout: q.isKnockout,
          expectedAnswer: q.expectedAnswer,
          position: idx + 1,
        })),
      }).unwrap();

      setSaveSuccess(true);
      setIsEditing(false);
      setTimeout(() => setSaveSuccess(false), 3000);
      if (onSaved) onSaved();
    } catch (err) {
      setSaveError(err?.data?.error?.message || "Failed to update job details");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb Navigation */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to pipeline
        </button>

        <span className="text-xs text-slate-400">
          Job requisition settings &middot;{" "}
          <strong className="text-slate-700">{form.title || job?.title}</strong>
        </span>
      </div>

      {/* Notifications */}
      {saveSuccess && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold">
              Job requisition and screening questions updated successfully
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSaveSuccess(false)}
            className="text-emerald-600 hover:text-emerald-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {saveError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span className="font-semibold">{saveError}</span>
          </div>
          <button
            type="button"
            onClick={() => setSaveError("")}
            className="text-rose-600 hover:text-rose-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <Badge
              variant={
                form.status === "Active"
                  ? "success"
                  : form.status === "Draft"
                    ? "warning"
                    : "neutral"
              }
              size="sm"
            >
              {form.status}
            </Badge>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
              {form.category}
            </span>
            <span className="text-xs text-slate-400">&bull;</span>
            <span className="text-xs text-slate-500">{form.type}</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mt-1">
            {isEditing ? (
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="text-xl font-bold text-slate-900 border border-blue-600 rounded-lg px-2 py-1 w-full max-w-lg focus:outline-none focus:ring-2 focus:ring-brand/20"
                placeholder="Job Title"
              />
            ) : (
              form.title || job?.title
            )}
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          {isEditing ? (
            <>
              <Button
                variant="outline"
                size="md"
                onClick={() => {
                  setIsEditing(false);
                  setSaveError("");
                }}
                disabled={isSaving}
                className="text-xs font-semibold"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={handleSave}
                disabled={isSaving}
                className="text-xs font-semibold"
              >
                {isSaving ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-1.5" />
                ) : (
                  <Save className="w-3.5 h-3.5 mr-1.5" />
                )}
                Save Changes
              </Button>
            </>
          ) : (
            <Button
              variant="outline"
              size="md"
              onClick={() => setIsEditing(true)}
              className="text-xs font-semibold cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 mr-1.5" />
              Edit Job Details & Questions
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Job Details & Requirements (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Card 1: Requisition Overview */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs space-y-5">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-blue-600" />
              Requisition & Experience Criteria
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {/* Location */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Location</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full text-xs rounded-xl border border-slate-200/80 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20"
                  />
                ) : (
                  <div className="text-xs font-semibold text-slate-900 flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {form.location}
                  </div>
                )}
              </div>

              {/* Employment Type */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Employment Type
                </label>
                {isEditing ? (
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full text-xs rounded-xl border border-slate-200/80 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20 cursor-pointer"
                  >
                    {EMPLOYMENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="text-xs font-semibold text-slate-900 mt-0.5">{form.type}</div>
                )}
              </div>

              {/* Status */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Publication Status
                </label>
                {isEditing ? (
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full text-xs rounded-xl border border-slate-200/80 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20 cursor-pointer"
                  >
                    <option value="Active">Active (Accepting Applicants)</option>
                    <option value="Draft">Draft (Internal Only)</option>
                    <option value="Closed">Closed (Position Filled)</option>
                  </select>
                ) : (
                  <div className="text-xs font-semibold text-slate-900 mt-0.5">{form.status}</div>
                )}
              </div>

              {/* Experience Range */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Experience Requirement (Years)
                </label>
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max="30"
                      value={form.minExp}
                      onChange={(e) => setForm({ ...form, minExp: e.target.value })}
                      className="w-24 text-xs rounded-xl border border-slate-200/80 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20"
                      placeholder="Min"
                    />
                    <span className="text-xs text-slate-400">to</span>
                    <input
                      type="number"
                      min="0"
                      max="30"
                      value={form.maxExp}
                      onChange={(e) => setForm({ ...form, maxExp: e.target.value })}
                      className="w-24 text-xs rounded-xl border border-slate-200/80 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20"
                      placeholder="Max"
                    />
                    <span className="text-xs text-slate-500">years</span>
                  </div>
                ) : (
                  <div className="text-xs font-semibold text-slate-900 mt-0.5">
                    {form.minExp} - {form.maxExp} years
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Card 2: Required & Preferred Skills */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs space-y-5">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              Technical Skills & Competencies
            </h3>

            {/* Must-have skills */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-700">
                Must-Have Skills (Core Criteria)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {form.mustHaveSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-brand-50 text-blue-600 border border-blue-600/20"
                  >
                    {skill}
                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMustSkill(skill)}
                        className="hover:text-rose-600 cursor-pointer ml-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </span>
                ))}
                {form.mustHaveSkills.length === 0 && (
                  <span className="text-xs text-slate-400 italic">No must-have skills added</span>
                )}
              </div>

              {isEditing && (
                <div className="flex items-center gap-2 mt-2 max-w-sm">
                  <input
                    type="text"
                    value={mustSkillInput}
                    onChange={(e) => setMustSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddMustSkill();
                      }
                    }}
                    placeholder="Add must-have skill and press Enter"
                    className="w-full text-xs rounded-xl border border-slate-200/80 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddMustSkill}
                    className="text-xs font-medium shrink-0"
                  >
                    Add
                  </Button>
                </div>
              )}
            </div>

            {/* Good-to-have skills */}
            <div className="space-y-2 pt-3 border-t border-slate-200/80/70">
              <label className="block text-xs font-medium text-slate-700">
                Good-to-Have Skills (Preferred / Bonus)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {form.goodToHaveSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200/80"
                  >
                    {skill}
                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => handleRemoveGoodSkill(skill)}
                        className="hover:text-rose-600 cursor-pointer ml-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </span>
                ))}
                {form.goodToHaveSkills.length === 0 && (
                  <span className="text-xs text-slate-400 italic">
                    No good-to-have skills added
                  </span>
                )}
              </div>

              {isEditing && (
                <div className="flex items-center gap-2 mt-2 max-w-sm">
                  <input
                    type="text"
                    value={goodSkillInput}
                    onChange={(e) => setGoodSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddGoodSkill();
                      }
                    }}
                    placeholder="Add bonus skill and press Enter"
                    className="w-full text-xs rounded-xl border border-slate-200/80 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddGoodSkill}
                    className="text-xs font-medium shrink-0"
                  >
                    Add
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Card 3: Job Description */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Job Description</h3>
            {isEditing ? (
              <textarea
                rows={6}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full text-xs rounded-xl border border-slate-200/80 p-3.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20 font-sans leading-relaxed"
                placeholder="Detailed description of the role, team responsibilities, and qualifications..."
              />
            ) : (
              <p className="text-xs text-slate-600 whitespace-pre-line leading-relaxed">
                {form.description || "No description provided."}
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Screening Questions & Knockout Criteria (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-blue-600" />
                  Screening questions
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Screen applicants and set knockout rules for automated flagging.
                </p>
              </div>
              <Badge variant="info" size="sm">
                {form.screeningQuestions.length}
              </Badge>
            </div>

            {/* Questions List */}
            <div className="space-y-3">
              {form.screeningQuestions.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-slate-200/80 rounded-xl">
                  <HelpCircle className="w-6 h-6 text-slate-300 mx-auto mb-1.5" />
                  <p className="text-xs font-medium text-slate-500">No screening questions</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Click edit to add questions for applicants.
                  </p>
                </div>
              ) : (
                form.screeningQuestions.map((q, idx) => (
                  <div
                    key={q.id || idx}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2">
                        <span className="w-5 h-5 rounded-md bg-slate-100 text-slate-700 font-medium font-mono text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <p className="text-xs font-semibold text-slate-900 leading-snug">
                          {q.question}
                        </p>
                      </div>

                      {isEditing && (
                        <button
                          type="button"
                          onClick={() => handleRemoveQuestion(idx)}
                          className="text-slate-400 hover:text-rose-600 transition-colors cursor-pointer shrink-0"
                          title="Remove question"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-xs">
                        {q.type === "yes_no"
                          ? "Yes/no question"
                          : q.type === "text"
                            ? "Text response"
                            : q.type}
                      </span>

                      {q.isKnockout ? (
                        <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200/70 font-medium flex items-center gap-1 text-xs">
                          <AlertCircle className="w-3 h-3 text-amber-600" />
                          Knockout rule (Expected: {q.expectedAnswer || "Yes"})
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-xs">
                          Standard question
                        </span>
                      )}

                      {isEditing && (
                        <button
                          type="button"
                          onClick={() => handleToggleKnockout(idx)}
                          className="text-blue-600 hover:underline font-medium ml-auto cursor-pointer text-xs"
                        >
                          {q.isKnockout ? "Unset knockout" : "Set knockout"}
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Add New Question Section (When in editing mode) */}
            {isEditing && (
              <div className="pt-3 border-t border-slate-200/80 space-y-3">
                <span className="text-xs font-semibold text-slate-900 block">
                  Add screening question
                </span>

                <textarea
                  rows={2}
                  value={newQuestionText}
                  onChange={(e) => setNewQuestionText(e.target.value)}
                  placeholder="e.g. Do you have hands-on experience in production environments?"
                  className="w-full text-xs rounded-xl border border-slate-200/80 p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20"
                />

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-0.5">
                      Question type
                    </label>
                    <select
                      value={newQuestionType}
                      onChange={(e) => setNewQuestionType(e.target.value)}
                      className="w-full text-xs rounded-lg border border-slate-200/80 p-1.5 text-slate-900 focus:outline-none"
                    >
                      <option value="yes_no">Yes / No</option>
                      <option value="text">Short Text</option>
                    </select>
                  </div>

                  {newQuestionType === "yes_no" && (
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-0.5">
                        Expected answer
                      </label>
                      <select
                        value={newQuestionExpected}
                        onChange={(e) => setNewQuestionExpected(e.target.value)}
                        className="w-full text-xs rounded-lg border border-slate-200/80 p-1.5 text-slate-900 focus:outline-none"
                      >
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newQuestionKnockout}
                      onChange={(e) => setNewQuestionKnockout(e.target.checked)}
                      className="rounded border-slate-200/80 text-blue-600 focus:ring-brand"
                    />
                    <span className="font-medium text-amber-800">Knockout question</span>
                  </label>

                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={handleAddQuestion}
                    disabled={!newQuestionText.trim()}
                    className="text-xs font-medium cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    Add question
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Card: Pipeline Stages Reference */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-blue-600" />
              Standard ATS pipeline
            </h3>
            <p className="text-xs text-slate-500">
              Applications for this requisition flow through the standard 5-stage evaluation:
            </p>

            <div className="space-y-1.5 pt-1">
              {[
                { stage: "Applied", desc: "Form & resume submission" },
                { stage: "Screening", desc: "HR screening & knockout verification" },
                { stage: "Tech round", desc: "Deep technical interview & live challenge" },
                { stage: "HR round", desc: "Behavioral & cultural fit interview" },
                { stage: "Offer", desc: "Requisition signoff & letter issuance" },
              ].map((s, idx) => (
                <div
                  key={s.stage}
                  className="flex items-center gap-2.5 text-xs p-2 rounded-lg bg-slate-50 border border-slate-200/80/60"
                >
                  <span className="w-5 h-5 rounded-md bg-slate-100 text-slate-700 font-medium font-mono text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="font-semibold text-slate-800">{s.stage}</span>
                  <span className="text-xs text-slate-400 ml-auto">{s.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
