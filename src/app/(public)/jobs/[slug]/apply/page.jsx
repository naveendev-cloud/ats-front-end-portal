"use client";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { ROUTES } from "@/constants/routes.constant";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function ApplicationFormPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params?.slug || "senior-nodejs-developer";

  // Capture source & ref silently from query string per design guide
  const source = searchParams?.get("source") || "Careers page";
  const ref = searchParams?.get("ref") || "";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    total_exp: "",
    current_company: "",
    notice_period: "",
    expected_ctc: "",
    node_experience: "yes",
    join_in_30_days: "yes",
    consent: false,
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxSize = 5 * 1024 * 1024; // 5 MB
    if (!file.name.match(/\.(pdf|docx|doc)$/i)) {
      setFileError("PDF or DOCX, up to 5 MB.");
      setSelectedFile(null);
      return;
    }

    if (file.size > maxSize) {
      setFileError("File exceeds 5 MB limit.");
      setSelectedFile(null);
      return;
    }

    setFileError("");
    setSelectedFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Full name is required.";
    if (!formData.email.trim()) newErrors.email = "Email is required.";
    if (!formData.phone.trim()) newErrors.phone = "Phone number is required.";
    if (!selectedFile) setFileError("Please choose a resume file to upload.");
    if (!formData.consent) newErrors.consent = "You must accept the data privacy policy.";

    if (Object.keys(newErrors).length > 0 || !selectedFile) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      // Integration payload
      const _payload = {
        ...formData,
        resume_name: selectedFile.name,
        source,
        ref,
      };

      await new Promise((resolve) => setTimeout(resolve, 700));
      const refNumber = `APP-${Math.floor(100000 + Math.random() * 900000)}`;
      router.push(`${ROUTES.CONFIRMATION}?ref=${refNumber}`);
    } catch {
      setIsSubmitting(false);
    }
  };

  const displayTitle = slug
    .split("-")
    .map((w) => (w === "nodejs" ? "Node.js" : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");

  return (
    <div className="min-h-screen bg-white">
      {/* Top red accent */}
      <div className="h-1 bg-brand w-full" />

      {/* Minimal Apply Header from PDF page 2 */}
      <header className="h-16 border-b border-border px-6 md:px-12 flex items-center justify-between">
        <Link
          href={ROUTES.CAREERS}
          className="text-xs sm:text-sm font-medium text-surface-800 hover:text-brand transition-colors"
        >
          Back to roles
        </Link>
        <span className="font-bold text-surface-900 text-lg tracking-tight">Suffescom</span>
      </header>

      {/* Form Container */}
      <main className="max-w-md mx-auto px-4 py-8 sm:py-12">
        <div className="space-y-1 mb-8">
          <h1 className="text-2xl font-bold text-surface-900 tracking-tight">
            Apply for {displayTitle}
          </h1>
          <p className="text-xs text-surface-500">Remote · Full-time · About 3 minutes</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-7">
          {/* Section: Your details */}
          <div className="space-y-3.5">
            <h2 className="text-sm font-bold text-surface-900">Your details</h2>
            <Input
              label="Full name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              error={errors.name}
            />
            <Input
              label="Email"
              type="email"
              required
              placeholder="name@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              error={errors.email}
            />
            <Input
              label="Phone"
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              error={errors.phone}
            />
          </div>

          {/* Section: Resume */}
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-surface-900">Resume</h2>
            <label className="block text-xs font-medium text-surface-900">Upload your resume</label>
            <div className="border border-dashed border-border rounded-lg p-3 bg-surface-50 flex items-center">
              <input
                type="file"
                accept=".pdf,.docx,.doc"
                onChange={handleFileChange}
                className="text-xs text-surface-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-border file:text-xs file:font-medium file:bg-white file:text-surface-800 hover:file:bg-surface-100 cursor-pointer"
                aria-label="Upload resume file"
              />
            </div>
            <p className="text-[11px] text-surface-400">PDF or DOCX, up to 5 MB.</p>
            {fileError && <p className="text-xs text-red-600">{fileError}</p>}
          </div>

          {/* Section: Experience */}
          <div className="space-y-3.5">
            <h2 className="text-sm font-bold text-surface-900">Experience</h2>
            <div>
              <label className="block text-xs font-medium text-surface-900 mb-1.5">
                Total experience
              </label>
              <select
                value={formData.total_exp}
                onChange={(e) => setFormData({ ...formData, total_exp: e.target.value })}
                className="w-full rounded-lg border border-border bg-white px-3.5 py-2 text-sm text-surface-900 focus:outline-none focus:ring-1 focus:ring-brand focus:border-brand"
              >
                <option value="">Select years</option>
                <option value="1-2">1 to 2 years</option>
                <option value="3-5">3 to 5 years</option>
                <option value="5-7">5 to 7 years</option>
                <option value="7+">7+ years</option>
              </select>
            </div>

            <Input
              label="Current company (optional)"
              value={formData.current_company}
              onChange={(e) => setFormData({ ...formData, current_company: e.target.value })}
            />

            <div>
              <label className="block text-xs font-medium text-surface-900 mb-1.5">
                Notice period
              </label>
              <select
                value={formData.notice_period}
                onChange={(e) => setFormData({ ...formData, notice_period: e.target.value })}
                className="w-full rounded-lg border border-border bg-white px-3.5 py-2 text-sm text-surface-900 focus:outline-none focus:ring-1 focus:ring-brand focus:border-brand"
              >
                <option value="">Select notice period</option>
                <option value="Immediate">Immediate</option>
                <option value="15 days">15 days</option>
                <option value="30 days">30 days</option>
                <option value="60 days">60 days</option>
              </select>
            </div>

            <Input
              label="Expected CTC (optional)"
              placeholder="e.g. ₹ 20,00,000"
              value={formData.expected_ctc}
              onChange={(e) => setFormData({ ...formData, expected_ctc: e.target.value })}
            />
          </div>

          {/* Section: A few quick questions */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-surface-900">A few quick questions</h2>

            <div>
              <label className="block text-xs font-medium text-surface-900 mb-2">
                Do you have 3 or more years of Node.js experience?
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label
                  className={`flex items-center gap-2 border rounded-lg px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
                    formData.node_experience === "yes"
                      ? "border-brand bg-brand-50/40 text-surface-900"
                      : "border-border text-surface-700 hover:bg-surface-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="node_exp"
                    value="yes"
                    checked={formData.node_experience === "yes"}
                    onChange={(e) => setFormData({ ...formData, node_experience: e.target.value })}
                    className="accent-brand"
                  />
                  <span>Yes</span>
                </label>
                <label
                  className={`flex items-center gap-2 border rounded-lg px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
                    formData.node_experience === "no"
                      ? "border-brand bg-brand-50/40 text-surface-900"
                      : "border-border text-surface-700 hover:bg-surface-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="node_exp"
                    value="no"
                    checked={formData.node_experience === "no"}
                    onChange={(e) => setFormData({ ...formData, node_experience: e.target.value })}
                    className="accent-brand"
                  />
                  <span>No</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-surface-900 mb-2">
                Can you join within 30 days?
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label
                  className={`flex items-center gap-2 border rounded-lg px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
                    formData.join_in_30_days === "yes"
                      ? "border-brand bg-brand-50/40 text-surface-900"
                      : "border-border text-surface-700 hover:bg-surface-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="join_30"
                    value="yes"
                    checked={formData.join_in_30_days === "yes"}
                    onChange={(e) => setFormData({ ...formData, join_in_30_days: e.target.value })}
                    className="accent-brand"
                  />
                  <span>Yes</span>
                </label>
                <label
                  className={`flex items-center gap-2 border rounded-lg px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
                    formData.join_in_30_days === "no"
                      ? "border-brand bg-brand-50/40 text-surface-900"
                      : "border-border text-surface-700 hover:bg-surface-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="join_30"
                    value="no"
                    checked={formData.join_in_30_days === "no"}
                    onChange={(e) => setFormData({ ...formData, join_in_30_days: e.target.value })}
                    className="accent-brand"
                  />
                  <span>No</span>
                </label>
              </div>
            </div>
          </div>

          {/* Consent Checkbox */}
          <div className="space-y-1">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={formData.consent}
                onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
                className="mt-0.5 rounded border-border text-brand focus:ring-brand accent-brand"
              />
              <span className="text-xs text-surface-600 leading-relaxed">
                I agree that Suffescom may store my details to consider me for this role.{" "}
                <Link href="#" className="text-brand underline hover:text-brand-600">
                  Privacy policy
                </Link>
              </span>
            </label>
            {errors.consent && <p className="text-xs text-red-600">{errors.consent}</p>}
          </div>

          {/* Submit Button: Full-width Red Button */}
          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full py-2.5 text-sm font-semibold rounded-lg"
              isLoading={isSubmitting}
            >
              Submit application
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
