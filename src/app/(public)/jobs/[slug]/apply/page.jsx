"use client";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import { ROUTES } from "@/constants/routes.constant";
import { ArrowLeft, CheckCircle2, FileText, UploadCloud } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function ApplicationFormPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params?.slug || "open-position";

  // Capture source & ref silently from URL query string
  const source = searchParams?.get("source") || "website";
  const ref = searchParams?.get("ref") || "";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    current_company: "",
    total_exp: "",
    current_ctc: "",
    expected_ctc: "",
    notice_period: "",
    consent: false,
    screening_worked_with_node: "yes",
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleBlur = (field) => {
    const val = formData[field];
    if (field === "name" && !val?.trim()) {
      setErrors((prev) => ({ ...prev, name: "Full name is required." }));
    } else if (field === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!val || !emailRegex.test(val)) {
        setErrors((prev) => ({ ...prev, email: "Enter a valid email address." }));
      } else {
        setErrors((prev) => ({ ...prev, email: "" }));
      }
    } else if (field === "phone") {
      if (!val || val.length < 10) {
        setErrors((prev) => ({ ...prev, phone: "Enter a valid 10-digit phone number." }));
      } else {
        setErrors((prev) => ({ ...prev, phone: "" }));
      }
    } else {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
    ];
    const maxSize = 5 * 1024 * 1024; // 5 MB

    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(pdf|docx|doc)$/i)) {
      setFileError("Only PDF and DOCX files are accepted.");
      setSelectedFile(null);
      return;
    }

    if (file.size > maxSize) {
      setFileError("File size exceeds maximum allowed limit (5 MB).");
      setSelectedFile(null);
      return;
    }

    setFileError("");
    setSelectedFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Full name is required.";
    if (!formData.email.trim()) newErrors.email = "Email is required.";
    if (!formData.phone.trim()) newErrors.phone = "Phone number is required.";
    if (!selectedFile) setFileError("Please upload your CV/Resume to proceed.");
    if (!formData.consent) newErrors.consent = "You must accept the data privacy policy.";

    if (Object.keys(newErrors).length > 0 || !selectedFile) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      // Integration payload with source & ref captured silently
      const _payload = {
        ...formData,
        source,
        ref,
      };
      await new Promise((resolve) => setTimeout(resolve, 800));

      const refNumber = `APP-${Math.floor(100000 + Math.random() * 900000)}`;
      router.push(`${ROUTES.CONFIRMATION}?ref=${refNumber}`);
    } catch {
      setIsSubmitting(false);
    }
  };

  const jobTitle = String(slug)
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-4">
      {/* Back Link */}
      <div>
        <Link
          href={ROUTES.JOB_DETAIL(slug)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-surface-500 hover:text-brand transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to job details
        </Link>
      </div>

      {/* Form Header */}
      <div>
        <h1 className="text-2xl font-bold text-surface-900 tracking-tight">Apply for {jobTitle}</h1>
        <p className="text-xs text-surface-500 mt-1">
          Complete the form below. Fields marked with * are required.
        </p>
      </div>

      <Card className="p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-surface-900 border-b border-border pb-2">
              1. Contact Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name *"
                required
                placeholder="John Doe"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                onBlur={() => handleBlur("name")}
                error={errors.name}
              />
              <Input
                label="Email Address *"
                type="email"
                required
                placeholder="john.doe@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                onBlur={() => handleBlur("email")}
                error={errors.email}
              />
            </div>
            <Input
              label="Phone Number *"
              type="tel"
              required
              placeholder="+91 98765 43210"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              onBlur={() => handleBlur("phone")}
              error={errors.phone}
            />
          </div>

          {/* Resume Upload */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-surface-700">
              2. Upload CV / Resume * (PDF or DOCX, max 5 MB)
            </label>
            <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:bg-surface-50 transition-colors cursor-pointer relative">
              <input
                type="file"
                accept=".pdf,.docx,.doc"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                aria-label="Upload CV or Resume"
              />
              <div className="flex flex-col items-center justify-center gap-2 pointer-events-none">
                <UploadCloud className="w-8 h-8 text-brand" />
                {selectedFile ? (
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-md border border-emerald-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      {selectedFile.name} ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
                    </span>
                  </div>
                ) : (
                  <>
                    <p className="text-xs font-medium text-surface-800">
                      Click to upload or drag and drop your resume
                    </p>
                    <p className="text-[11px] text-surface-400">PDF, DOCX up to 5MB</p>
                  </>
                )}
              </div>
            </div>
            {fileError && <p className="text-xs text-red-600 mt-1">{fileError}</p>}
          </div>

          {/* Professional Experience & Compensation */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-surface-900 border-b border-border pb-2">
              3. Experience & Compensation
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Current Company"
                placeholder="Suffescom / TCS / Freelance"
                value={formData.current_company}
                onChange={(e) => setFormData({ ...formData, current_company: e.target.value })}
              />
              <Input
                label="Total Experience (Years)"
                type="number"
                step="0.5"
                placeholder="4.5"
                value={formData.total_exp}
                onChange={(e) => setFormData({ ...formData, total_exp: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Current Annual CTC (INR)"
                type="number"
                placeholder="1500000"
                value={formData.current_ctc}
                onChange={(e) => setFormData({ ...formData, current_ctc: e.target.value })}
              />
              <Input
                label="Expected Annual CTC (INR)"
                type="number"
                placeholder="2000000"
                value={formData.expected_ctc}
                onChange={(e) => setFormData({ ...formData, expected_ctc: e.target.value })}
              />
            </div>
            <Input
              label="Notice Period (e.g. Immediate / 30 Days)"
              placeholder="30 Days"
              value={formData.notice_period}
              onChange={(e) => setFormData({ ...formData, notice_period: e.target.value })}
            />
          </div>

          {/* Screening Question */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-surface-900 border-b border-border pb-2">
              4. Screening Questions
            </h2>
            <div>
              <label className="block text-xs font-semibold text-surface-700 mb-2">
                Do you have hands-on experience building production full-stack web applications? *
              </label>
              <div className="flex items-center gap-6 text-xs text-surface-800">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="screening_worked_with_node"
                    value="yes"
                    checked={formData.screening_worked_with_node === "yes"}
                    onChange={(e) =>
                      setFormData({ ...formData, screening_worked_with_node: e.target.value })
                    }
                    className="text-brand focus:ring-brand"
                  />
                  <span>Yes</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="screening_worked_with_node"
                    value="no"
                    checked={formData.screening_worked_with_node === "no"}
                    onChange={(e) =>
                      setFormData({ ...formData, screening_worked_with_node: e.target.value })
                    }
                    className="text-brand focus:ring-brand"
                  />
                  <span>No</span>
                </label>
              </div>
            </div>
          </div>

          {/* Consent Checkbox */}
          <div className="border-t border-border pt-4">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={formData.consent}
                onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
                className="mt-0.5 rounded border-surface-300 text-brand focus:ring-brand"
              />
              <span className="text-xs text-surface-600">
                I hereby consent to Suffescom storing and processing my personal data and resume for
                recruitment purposes in accordance with the ATS privacy policy. *
              </span>
            </label>
            {errors.consent && <p className="text-xs text-red-600 mt-1">{errors.consent}</p>}
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={isSubmitting}
            >
              Submit Application
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
