"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { COMPANY_INFO } from "@/constants/company.constant";
import { ROUTES } from "@/constants/routes.constant";
import {
  useApplyPublicJobMutation,
  useGetPublicJobBySlugQuery,
  useUploadResumeMutation,
} from "@/store/api/jobsApi";
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Building,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  HelpCircle,
  Layers,
  Lock,
  MapPin,
  Send,
  Share2,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { use, useState } from "react";

export default function JobDetailPage({ params }) {
  const unwrappedParams = typeof params?.then === "function" ? use(params) : params;
  const slug = unwrappedParams?.slug || "";
  const router = useRouter();

  // RTK Query: Live Job Details & Screening Questions
  const {
    data: job,
    isLoading,
    error,
  } = useGetPublicJobBySlugQuery(slug, {
    skip: !slug,
  });

  const [applyMutation, { isLoading: isSubmittingApplication }] = useApplyPublicJobMutation();
  const [uploadResumeMutation, { isLoading: isUploadingResume }] = useUploadResumeMutation();
  const isSubmitting = isSubmittingApplication || isUploadingResume;

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    currentCompany: "",
    totalExp: "",
    currentCtc: "",
    expectedCtc: "",
    noticePeriod: "30",
    consent: false,
  });

  const [answers, setAnswers] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [formErrors, setFormErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  // Resume file handler
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxSize = 5 * 1024 * 1024; // 5 MB
    if (!file.name.match(/\.(pdf|docx|doc)$/i)) {
      setFileError("Please upload a PDF or DOCX file (up to 5 MB).");
      setSelectedFile(null);
      return;
    }

    if (file.size > maxSize) {
      setFileError("File size exceeds 5 MB limit.");
      setSelectedFile(null);
      return;
    }

    setFileError("");
    setSelectedFile(file);
  };

  // Answer change handler
  const handleAnswerChange = (questionId, value) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  // Copy job link
  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  // Form Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    const errors = {};
    if (!formData.name.trim()) errors.name = "Full name is required.";
    if (!formData.email.trim()) errors.email = "Email address is required.";
    if (!formData.phone.trim()) errors.phone = "Phone number is required.";
    if (!formData.consent) errors.consent = "You must agree to the data consent policy.";

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});

    try {
      // Step 1: Upload real resume file to S3 Floci if selected
      let resumeUrl = undefined;
      if (selectedFile) {
        const uploadData = new FormData();
        uploadData.append("resume", selectedFile);
        const uploadRes = await uploadResumeMutation(uploadData).unwrap();
        resumeUrl = uploadRes?.url;
      }

      // Step 2: Map screening questions answers
      const answersPayload = Object.entries(answers).map(([questionId, answer]) => ({
        questionId,
        answer: String(answer),
      }));

      // Step 3: Submit application with verified S3 resume URL
      const res = await applyMutation({
        jobId: job.id,
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        currentCompany: formData.currentCompany.trim() || undefined,
        totalExp: formData.totalExp ? Number(formData.totalExp) : undefined,
        currentCtc: formData.currentCtc ? Number(formData.currentCtc) : undefined,
        expectedCtc: formData.expectedCtc ? Number(formData.expectedCtc) : undefined,
        noticePeriod: formData.noticePeriod ? Number(formData.noticePeriod) : 30,
        resumeUrl,
        source: "Careers page",
        answers: answersPayload,
      }).unwrap();

      const refCode = res?.data?.applicationId || `APP-${Date.now().toString(36).toUpperCase()}`;
      router.push(`${ROUTES.CONFIRMATION}?ref=${refCode}&job=${encodeURIComponent(job.title)}`);
    } catch (err) {
      setSubmitError(
        err?.data?.error?.message || "Failed to submit application. Please verify your details.",
      );
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 rounded-full border-2 border-brand border-t-transparent animate-spin" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="text-center py-16 space-y-4">
        <Briefcase className="w-12 h-12 text-surface-300 mx-auto" />
        <h2 className="text-lg font-bold text-surface-900">Position Not Found</h2>
        <p className="text-xs text-surface-500 max-w-sm mx-auto">
          This job requisition is no longer active or the link may have expired.
        </p>
        <Link href={ROUTES.CAREERS}>
          <Button variant="outline" size="sm" className="mt-2">
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
            Browse all open positions
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Top Breadcrumb Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href={ROUTES.CAREERS}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-surface-600 hover:text-brand transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to all open positions
        </Link>

        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-surface-600 hover:text-surface-900 px-3 py-1.5 rounded-lg border border-border bg-white shadow-2xs hover:bg-surface-50 transition-colors cursor-pointer"
        >
          {copiedLink ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-emerald-700">Link Copied!</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 text-surface-500" />
              <span>Share Position</span>
            </>
          )}
        </button>
      </div>

      {/* Hero Header Card */}
      <div className="rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="brand">{job.category || job.department || "Engineering"}</Badge>
          <Badge variant="neutral">{job.type || "Full-time"}</Badge>
          <span className="text-xs text-surface-400">&bull;</span>
          <span className="text-xs text-surface-500 font-medium">Posted {job.posted}</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-surface-900 tracking-tight">
          {job.title}
        </h1>

        <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-xs text-surface-500 pt-1 border-t border-border/70">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-surface-400" />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-surface-400" />
            {job.experience} experience
          </span>
          <span className="inline-flex items-center gap-1.5" title={COMPANY_INFO.address}>
            <Building className="w-4 h-4 text-surface-400 shrink-0" />
            <span className="truncate max-w-[280px]">{COMPANY_INFO.shortAddress}</span>
          </span>
        </div>
      </div>

      {/* Split 2-Column Enterprise Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Detailed Job Description & Requirements (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: Overview & Responsibilities */}
          <div className="rounded-2xl border border-border bg-white p-6 sm:p-7 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-surface-900 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-brand" />
              About the Role
            </h2>
            <div className="text-xs sm:text-sm text-surface-700 leading-relaxed whitespace-pre-line space-y-3">
              {job.description}
            </div>
          </div>

          {/* Card 2: Technical Skills & Competencies */}
          <div className="rounded-2xl border border-border bg-white p-6 sm:p-7 shadow-2xs space-y-5">
            <h2 className="text-base font-bold text-surface-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand" />
              Skills & Technical Stack
            </h2>

            {/* Must-have skills */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-surface-700 block">
                Must-Have Competencies
              </span>
              <div className="flex flex-wrap gap-1.5">
                {job.mustHaveSkills?.map((skill) => (
                  <span
                    key={skill}
                    className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-brand-50 text-brand border border-brand/20"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Good-to-have skills */}
            {job.goodToHaveSkills && job.goodToHaveSkills.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-border/70">
                <span className="text-xs font-semibold text-surface-700 block">
                  Good-to-Have / Preferred
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {job.goodToHaveSkills.map((skill) => (
                    <span
                      key={skill}
                      className="text-xs font-medium px-2.5 py-1 rounded-lg bg-surface-100 text-surface-700 border border-border"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Card 3: Transparent Hiring Process */}
          <div className="rounded-2xl border border-border bg-white p-6 sm:p-7 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-surface-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-brand" />
              Our 5-Stage Hiring Process
            </h2>
            <p className="text-xs text-surface-500">
              We respect your time. Every applicant progresses through structured, objective
              milestones:
            </p>

            <div className="space-y-2.5 pt-1">
              {[
                { stage: "1. Application Review", desc: "Resume & screening answers review by HR" },
                {
                  stage: "2. Initial Screening",
                  desc: "Brief 20-min conversation on role alignment",
                },
                {
                  stage: "3. Technical Deep-Dive",
                  desc: "Live challenge or architecture discussion",
                },
                { stage: "4. Cultural & HR Round", desc: "Leadership and team dynamics interview" },
                { stage: "5. Formal Offer", desc: "Compensation discussion and sign-off" },
              ].map((s) => (
                <div
                  key={s.stage}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-surface-50 border border-border/60 text-xs"
                >
                  <span className="font-semibold text-surface-900">{s.stage}</span>
                  <span className="text-surface-500 text-[11px]">{s.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Sticky Application Form (5 cols) */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-4">
          <div className="rounded-2xl border border-border bg-white p-6 shadow-md space-y-5">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-surface-900">Apply for this Position</h2>
                <Badge variant="brand" size="sm">
                  Direct Apply
                </Badge>
              </div>
              <p className="text-xs text-surface-500 mt-1">
                Fill in your credentials to apply directly. No account creation required.
              </p>
            </div>

            {submitError && (
              <div className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Full Name */}
              <div>
                <label className="block font-medium text-surface-700 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Sharma"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-xl border border-border px-3.5 py-2.5 text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                />
                {formErrors.name && (
                  <span className="text-[11px] text-rose-600 mt-0.5 block">{formErrors.name}</span>
                )}
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-surface-700 mb-1">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-xl border border-border px-3.5 py-2.5 text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                  {formErrors.email && (
                    <span className="text-[11px] text-rose-600 mt-0.5 block">
                      {formErrors.email}
                    </span>
                  )}
                </div>

                <div>
                  <label className="block font-medium text-surface-700 mb-1">
                    Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full rounded-xl border border-border px-3.5 py-2.5 text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                  {formErrors.phone && (
                    <span className="text-[11px] text-rose-600 mt-0.5 block">
                      {formErrors.phone}
                    </span>
                  )}
                </div>
              </div>

              {/* Experience & Company */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-surface-700 mb-1">
                    Total Experience (Years)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    placeholder="e.g. 5"
                    value={formData.totalExp}
                    onChange={(e) => setFormData({ ...formData, totalExp: e.target.value })}
                    className="w-full rounded-xl border border-border px-3.5 py-2.5 text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </div>

                <div>
                  <label className="block font-medium text-surface-700 mb-1">Current Company</label>
                  <input
                    type="text"
                    placeholder="e.g. Tech Mahindra"
                    value={formData.currentCompany}
                    onChange={(e) => setFormData({ ...formData, currentCompany: e.target.value })}
                    className="w-full rounded-xl border border-border px-3.5 py-2.5 text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </div>
              </div>

              {/* Notice Period & Compensation */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-surface-700 mb-1">Notice Period</label>
                  <select
                    value={formData.noticePeriod}
                    onChange={(e) => setFormData({ ...formData, noticePeriod: e.target.value })}
                    className="w-full rounded-xl border border-border px-3 py-2.5 text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand/20 cursor-pointer"
                  >
                    <option value="0">Immediate</option>
                    <option value="15">15 days</option>
                    <option value="30">30 days</option>
                    <option value="60">60 days</option>
                    <option value="90">90 days</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-surface-700 mb-1">
                    Current CTC (LPA)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 12"
                    value={formData.currentCtc}
                    onChange={(e) => setFormData({ ...formData, currentCtc: e.target.value })}
                    className="w-full rounded-xl border border-border px-3 py-2.5 text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand/20"
                  />
                </div>

                <div>
                  <label className="block font-medium text-surface-700 mb-1">Expected (LPA)</label>
                  <input
                    type="number"
                    placeholder="e.g. 18"
                    value={formData.expectedCtc}
                    onChange={(e) => setFormData({ ...formData, expectedCtc: e.target.value })}
                    className="w-full rounded-xl border border-border px-3 py-2.5 text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand/20"
                  />
                </div>
              </div>

              {/* Resume Upload */}
              <div>
                <label className="block font-medium text-surface-700 mb-1">
                  Upload Resume / CV (PDF / DOCX)
                </label>
                <div className="border border-dashed border-border rounded-xl p-3.5 bg-surface-50/70 text-center relative hover:bg-surface-100/60 transition-colors">
                  <input
                    type="file"
                    accept=".pdf,.docx,.doc"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  {selectedFile ? (
                    <div className="flex items-center justify-between text-left">
                      <div className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-brand" />
                        <div>
                          <p className="font-semibold text-surface-900 text-xs truncate max-w-[200px]">
                            {selectedFile.name}
                          </p>
                          <p className="text-[10px] text-surface-400">
                            {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFile(null);
                        }}
                        className="text-surface-400 hover:text-rose-600 p-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <Upload className="w-5 h-5 text-surface-400 mx-auto" />
                      <p className="font-semibold text-surface-700 text-xs">
                        Click or drag resume file here
                      </p>
                      <p className="text-[10px] text-surface-400">PDF or DOCX, up to 5 MB</p>
                    </div>
                  )}
                </div>
                {fileError && (
                  <span className="text-[11px] text-rose-600 mt-1 block">{fileError}</span>
                )}
              </div>

              {/* Dynamic Screening Questions */}
              {job.screeningQuestions && job.screeningQuestions.length > 0 && (
                <div className="pt-2 border-t border-border space-y-3">
                  <span className="font-bold text-surface-900 block flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 text-brand" />
                    Screening Questions
                  </span>

                  {job.screeningQuestions.map((q, idx) => (
                    <div
                      key={q.id}
                      className="p-3 rounded-xl border border-border bg-surface-50/60 space-y-2"
                    >
                      <label className="block font-semibold text-surface-800 text-xs leading-snug">
                        {idx + 1}. {q.question}
                      </label>

                      {q.type === "yes_no" ? (
                        <div className="flex items-center gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => handleAnswerChange(q.id, "yes")}
                            className={`flex-1 py-1.5 px-3 rounded-lg border font-semibold text-xs transition-colors cursor-pointer ${
                              answers[q.id] === "yes"
                                ? "bg-brand text-white border-brand"
                                : "bg-white text-surface-700 border-border hover:bg-surface-50"
                            }`}
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAnswerChange(q.id, "no")}
                            className={`flex-1 py-1.5 px-3 rounded-lg border font-semibold text-xs transition-colors cursor-pointer ${
                              answers[q.id] === "no"
                                ? "bg-brand text-white border-brand"
                                : "bg-white text-surface-700 border-border hover:bg-surface-50"
                            }`}
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <input
                          type="text"
                          placeholder="Your answer..."
                          value={answers[q.id] || ""}
                          onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                          className="w-full rounded-lg border border-border bg-white px-3 py-1.5 text-surface-900 text-xs focus:outline-none focus:ring-1 focus:ring-brand"
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Data Consent */}
              <div className="pt-2">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.consent}
                    onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
                    className="rounded border-border text-brand focus:ring-brand mt-0.5"
                  />
                  <span className="text-[11px] text-surface-600 leading-snug">
                    I agree to allow Suffescom ATS to process my application and resume for hiring
                    evaluation.
                  </span>
                </label>
                {formErrors.consent && (
                  <span className="text-[11px] text-rose-600 mt-1 block">{formErrors.consent}</span>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={isSubmitting}
                className="w-full text-xs font-semibold py-3 cursor-pointer shadow-md"
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Submitting Application...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-1.5">
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Application</span>
                  </div>
                )}
              </Button>

              <div className="flex items-center justify-center gap-1.5 text-[10px] text-surface-400 pt-1">
                <Lock className="w-3 h-3 text-surface-400" />
                <span>Your application is encrypted and sent directly to HR.</span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
