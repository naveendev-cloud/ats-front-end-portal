"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { COMPANY_INFO } from "@/constants/company.constant";
import { ROUTES } from "@/constants/routes.constant";
import {
  useApplyPublicJobMutation,
  useGetCandidateSourcesQuery,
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
  Upload,
  X,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { use, useEffect, useRef, useState } from "react";

const IS_DEV = process.env.NODE_ENV === "development";
const TURNSTILE_SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || (IS_DEV ? "1x00000000000000000000AA" : "");

function generateIdempotencyKey() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `idem-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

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
  const { data: sourceOptions = [] } = useGetCandidateSourcesQuery();
  const isSubmitting = isSubmittingApplication || isUploadingResume;

  const activeSources =
    sourceOptions.length > 0
      ? sourceOptions.map((s) => s.name)
      : ["Careers page", "LinkedIn", "Naukri", "Indeed", "Referral", "Agency"];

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
    source: "Careers page",
    consent: false,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const utm = params.get("source") || params.get("utm_source");
    if (utm) {
      const names =
        sourceOptions.length > 0
          ? sourceOptions.map((s) => s.name)
          : ["Careers page", "LinkedIn", "Naukri", "Indeed", "Referral", "Agency"];
      const matched = names.find((s) => s.toLowerCase() === utm.trim().toLowerCase());
      setFormData((prev) => ({ ...prev, source: matched || utm.trim() }));
    }
  }, [sourceOptions]);

  const [answers, setAnswers] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [formErrors, setFormErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [turnstileReady, setTurnstileReady] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState(generateIdempotencyKey);
  const uploadedResumeRef = useRef(null);
  const turnstileRef = useRef(null);
  const turnstileWidgetId = useRef(null);

  useEffect(() => {
    if (!job?.id || !TURNSTILE_SITE_KEY || typeof window === "undefined") return;

    const renderWidget = () => {
      if (!window.turnstile || !turnstileRef.current || turnstileWidgetId.current !== null) {
        return;
      }
      setTurnstileReady(true);
      turnstileWidgetId.current = window.turnstile.render(turnstileRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        callback: (token) => setCaptchaToken(token),
        "expired-callback": () => setCaptchaToken(""),
      });
    };

    if (window.turnstile) {
      renderWidget();
    } else if (!document.getElementById("cf-turnstile-script")) {
      const script = document.createElement("script");
      script.id = "cf-turnstile-script";
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = renderWidget;
      document.head.appendChild(script);
    } else {
      const timer = setInterval(() => {
        if (window.turnstile) {
          clearInterval(timer);
          renderWidget();
        }
      }, 200);
      return () => clearInterval(timer);
    }

    return () => {
      if (window.turnstile && turnstileWidgetId.current !== null) {
        window.turnstile.remove(turnstileWidgetId.current);
        turnstileWidgetId.current = null;
      }
    };
  }, [job?.id]);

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
    if (!captchaToken) errors.captcha = "Please complete the human verification check.";

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});

    try {
      // Step 1: Upload real resume file to S3 once per selected file
      let resumeUrl = undefined;
      let resumeText = undefined;
      if (selectedFile) {
        const fileSignature = `${selectedFile.name}:${selectedFile.size}:${selectedFile.lastModified}`;
        if (uploadedResumeRef.current?.signature === fileSignature) {
          resumeUrl = uploadedResumeRef.current.url;
          resumeText = uploadedResumeRef.current.resumeText;
        } else {
          const uploadData = new FormData();
          uploadData.append("resume", selectedFile);
          const uploadRes = await uploadResumeMutation(uploadData).unwrap();
          resumeUrl = uploadRes?.url;
          resumeText = uploadRes?.resumeText || undefined;
          uploadedResumeRef.current = { signature: fileSignature, url: resumeUrl, resumeText };
        }
      }

      // Step 2: Map screening questions answers
      const answersPayload = Object.entries(answers).map(([questionId, answer]) => ({
        questionId,
        answer: String(answer),
      }));

      // Step 3: Submit application with verified S3 resume URL
      const res = await applyMutation({
        idempotencyKey,
        captchaToken,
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
        resumeText,
        source: formData.source || "Careers page",
        answers: answersPayload,
      }).unwrap();

      const refCode = res?.data?.applicationId || `APP-${Date.now().toString(36).toUpperCase()}`;
      router.push(`${ROUTES.CONFIRMATION}?ref=${refCode}&job=${encodeURIComponent(job.title)}`);
    } catch (err) {
      if (err?.status && err.status >= 400 && err.status < 500) {
        setIdempotencyKey(generateIdempotencyKey());
      }
      setSubmitError(
        err?.data?.error?.message || "Failed to submit application. Please verify your details.",
      );
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="text-center py-16 space-y-4">
        <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900">Position Not Found</h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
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
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <Link
          href={ROUTES.CAREERS}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to all open positions
        </Link>

        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 bg-white shadow-2xs hover:bg-slate-50 transition-colors cursor-pointer"
        >
          {copiedLink ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-emerald-700">Link copied</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Share position</span>
            </>
          )}
        </button>
      </div>

      {/* Hero Header Card */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="brand">{job.category || job.department || "Engineering"}</Badge>
          <Badge variant="neutral">{job.type || "Full-time"}</Badge>
          <span className="text-xs text-slate-300">&bull;</span>
          <span className="text-xs text-slate-500 font-medium font-mono">Posted {job.posted}</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-snug">
          {job.title}
        </h1>

        <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-xs text-slate-500 pt-3 border-t border-slate-100 font-medium">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-slate-400" />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-slate-400" />
            {job.experience} experience
          </span>
          <span className="inline-flex items-center gap-1.5" title={COMPANY_INFO.address}>
            <Building className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="truncate max-w-[280px]">{COMPANY_INFO.shortAddress}</span>
          </span>
        </div>
      </div>

      {/* Split 2-Column Enterprise Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Detailed Job Description & Requirements (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: Overview & Responsibilities */}
          <div className="rounded-xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-blue-600" />
              About the role
            </h2>
            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line space-y-3">
              {job.description}
            </div>
          </div>

          {/* Card 2: Technical Skills & Competencies */}
          <div className="rounded-xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs space-y-5">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-slate-500" />
              Skills &amp; Technical Stack
            </h2>

            {/* Must-have skills */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-700 block">
                Must-Have Competencies
              </span>
              <div className="flex flex-wrap gap-1.5">
                {job.mustHaveSkills?.map((skill) => (
                  <span
                    key={skill}
                    className="text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200/60 font-mono"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Good-to-have skills */}
            {job.goodToHaveSkills && job.goodToHaveSkills.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-slate-100">
                <span className="text-xs font-semibold text-slate-700 block">
                  Good-to-Have / Preferred
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {job.goodToHaveSkills.map((skill) => (
                    <span
                      key={skill}
                      className="text-xs font-medium px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200/60 font-mono"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Card 3: Transparent Hiring Process */}
          <div className="rounded-xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              Our 5-Stage Hiring Process
            </h2>
            <p className="text-xs text-slate-500">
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
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                >
                  <span className="font-semibold text-slate-900">{s.stage}</span>
                  <span className="text-slate-500 text-xs">{s.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Sticky Application Form (5 cols) */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-4">
          <div className="rounded-xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-sm space-y-5">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">Apply for this position</h2>
                <Badge variant="brand" size="sm">
                  Direct Apply
                </Badge>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Fill in your credentials to apply directly. No account creation required.
              </p>
            </div>

            {submitError && (
              <div className="p-3 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Full Name */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Sharma"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
                />
                {formErrors.name && (
                  <span className="text-xs text-rose-600 mt-0.5 block">{formErrors.name}</span>
                )}
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all font-mono"
                  />
                  {formErrors.email && (
                    <span className="text-xs text-rose-600 mt-0.5 block">{formErrors.email}</span>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all font-mono"
                  />
                  {formErrors.phone && (
                    <span className="text-xs text-rose-600 mt-0.5 block">{formErrors.phone}</span>
                  )}
                </div>
              </div>

              {/* Experience & Company */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Total Experience (Years)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    placeholder="e.g. 5"
                    value={formData.totalExp}
                    onChange={(e) => setFormData({ ...formData, totalExp: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Current Company</label>
                  <input
                    type="text"
                    placeholder="e.g. Tech Mahindra"
                    value={formData.currentCompany}
                    onChange={(e) => setFormData({ ...formData, currentCompany: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
                  />
                </div>
              </div>

              {/* Notice Period & Compensation */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Notice Period</label>
                  <select
                    value={formData.noticePeriod}
                    onChange={(e) => setFormData({ ...formData, noticePeriod: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer font-medium"
                  >
                    <option value="0">Immediate</option>
                    <option value="15">15 days</option>
                    <option value="30">30 days</option>
                    <option value="60">60 days</option>
                    <option value="90">90 days</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Current CTC (LPA)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 12"
                    value={formData.currentCtc}
                    onChange={(e) => setFormData({ ...formData, currentCtc: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Expected (LPA)</label>
                  <input
                    type="number"
                    placeholder="e.g. 18"
                    value={formData.expectedCtc}
                    onChange={(e) => setFormData({ ...formData, expectedCtc: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-mono"
                  />
                </div>
              </div>

              {/* Candidate Source */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Where did you hear about this role?
                </label>
                <select
                  value={formData.source}
                  onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {activeSources.map((src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  ))}
                  {!activeSources.includes(formData.source) && formData.source && (
                    <option value={formData.source}>{formData.source}</option>
                  )}
                </select>
              </div>

              {/* Resume Upload */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Upload Resume / CV (PDF / DOCX)
                </label>
                <div className="border border-dashed border-slate-300 rounded-xl p-4 bg-slate-50/70 text-center relative hover:bg-slate-100/60 transition-colors">
                  <input
                    type="file"
                    accept=".pdf,.docx,.doc"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  {selectedFile ? (
                    <div className="flex items-center justify-between text-left">
                      <div className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-blue-600" />
                        <div>
                          <p className="font-semibold text-slate-900 text-xs truncate max-w-[200px] font-mono">
                            {selectedFile.name}
                          </p>
                          <p className="text-xs text-slate-400 font-mono tabular-nums">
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
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <Upload className="w-5 h-5 text-slate-400 mx-auto" />
                      <p className="font-semibold text-slate-700 text-xs">
                        Click or drag resume file here
                      </p>
                      <p className="text-[11px] text-slate-400">PDF or DOCX, up to 5 MB</p>
                    </div>
                  )}
                </div>
                {fileError && <span className="text-xs text-rose-600 mt-1 block">{fileError}</span>}
              </div>

              {/* Dynamic Screening Questions */}
              {job.screeningQuestions && job.screeningQuestions.length > 0 && (
                <div className="pt-2 border-t border-slate-100 space-y-3">
                  <span className="font-bold text-slate-900 block flex items-center gap-1.5 text-xs">
                    <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
                    Screening Questions
                  </span>

                  {job.screeningQuestions.map((q, idx) => (
                    <div
                      key={q.id}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
                    >
                      <label className="block font-semibold text-slate-800 text-xs leading-snug">
                        {idx + 1}. {q.question}
                      </label>

                      {q.type === "yes_no" ? (
                        <div className="flex items-center gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => handleAnswerChange(q.id, "yes")}
                            className={`flex-1 py-1.5 px-3 rounded-lg border font-semibold text-xs transition-colors cursor-pointer ${
                              answers[q.id] === "yes"
                                ? "bg-blue-600 text-white border-blue-600 shadow-2xs"
                                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                            }`}
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAnswerChange(q.id, "no")}
                            className={`flex-1 py-1.5 px-3 rounded-lg border font-semibold text-xs transition-colors cursor-pointer ${
                              answers[q.id] === "no"
                                ? "bg-blue-600 text-white border-blue-600 shadow-2xs"
                                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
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
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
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
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 mt-0.5"
                  />
                  <span className="text-xs text-slate-600 leading-snug">
                    I agree to allow Suffescom ATS to process my application and resume for hiring
                    evaluation.
                  </span>
                </label>
                {formErrors.consent && (
                  <span className="text-xs text-rose-600 mt-1 block">{formErrors.consent}</span>
                )}
              </div>

              {/* Captcha Verification */}
              <div className="pt-1">
                <div ref={turnstileRef} />
                {!turnstileReady && IS_DEV && (
                  <label className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(captchaToken)}
                      onChange={(e) =>
                        setCaptchaToken(e.target.checked ? `dev-human-verified-${Date.now()}` : "")
                      }
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-xs font-medium text-slate-700">
                      Verify you are human (Dev anti-bot fallback)
                    </span>
                  </label>
                )}
                {!turnstileReady && !IS_DEV && (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                    Human verification widget could not load. Please disable ad-blockers or refresh
                    the page.
                  </p>
                )}
                {formErrors.captcha && (
                  <span className="text-xs text-rose-600 mt-1 block">{formErrors.captcha}</span>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={isSubmitting}
                className="w-full text-xs font-semibold py-2.5 cursor-pointer shadow-xs"
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Submitting application...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-1.5">
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Application</span>
                  </div>
                )}
              </Button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-1">
                <Lock className="w-3 h-3 text-slate-400" />
                <span>Encrypted transmission &bull; Direct HR dispatch</span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
