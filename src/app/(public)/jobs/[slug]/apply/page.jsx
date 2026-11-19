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
    node_experience: "",
    join_in_30_days: "",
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
    if (!formData.consent) newErrors.consent = "You must agree to the privacy policy.";

    if (Object.keys(newErrors).length > 0 || !selectedFile) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const _payload = {
        ...formData,
        resume_name: selectedFile.name,
        source,
        ref,
      };

      await new Promise((resolve) => setTimeout(resolve, 600));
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
    <div className="min-h-screen bg-white font-sans text-surface-900">
      {/* Top brand accent stripe (#2F5BEA) */}
      <div className="h-1 bg-brand w-full" />

      {/* Header matching PDF Page 2 */}
      <header className="h-16 border-b border-border px-6 md:px-12 flex items-center justify-between">
        <Link
          href={ROUTES.CAREERS}
          className="text-sm font-normal text-surface-900 hover:text-brand transition-colors"
        >
          Back to roles
        </Link>
        <span className="font-bold text-surface-900 text-lg tracking-tight">Suffescom</span>
      </header>

      {/* Main Single Column Form Container */}
      <main className="max-w-md mx-auto px-4 py-8">
        <div className="space-y-1 mb-8">
          <h1 className="text-2xl font-bold text-surface-900 tracking-tight leading-snug">
            Apply for {displayTitle}
          </h1>
          <p className="text-sm text-surface-500 font-normal">
            Remote / Full-time / About 3 minutes
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section: Your details */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-surface-900">Your details</h2>
            <div>
              <label className="block text-xs font-medium text-surface-900 mb-1.5">Full name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                error={errors.name}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-surface-900 mb-1.5">Email</label>
              <Input
                type="email"
                placeholder="name@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                error={errors.email}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-surface-900 mb-1.5">Phone</label>
              <Input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                error={errors.phone}
              />
            </div>
          </div>

          {/* Section: Resume */}
          <div className="space-y-2 pt-1">
            <h2 className="text-base font-bold text-surface-900">Resume</h2>
            <label className="block text-xs font-medium text-surface-900">Upload your resume</label>
            <div className="border border-dashed border-border rounded-lg p-3 bg-surface-50/50 flex items-center">
              <input
                type="file"
                accept=".pdf,.docx,.doc"
                onChange={handleFileChange}
                className="text-xs text-surface-500 file:mr-3 file:py-1 file:px-3 file:rounded-md file:border file:border-border file:text-xs file:font-medium file:bg-white file:text-surface-900 hover:file:bg-surface-50 cursor-pointer"
                aria-label="Upload resume file"
              />
            </div>
            <p className="text-xs text-surface-400">PDF or DOCX, up to 5 MB.</p>
            {fileError && <p className="text-xs text-red-600">{fileError}</p>}
          </div>

          {/* Section: Experience */}
          <div className="space-y-4 pt-1">
            <h2 className="text-base font-bold text-surface-900">Experience</h2>
            <div>
              <label className="block text-xs font-medium text-surface-900 mb-1.5">
                Total experience
              </label>
              <select
                value={formData.total_exp}
                onChange={(e) => setFormData({ ...formData, total_exp: e.target.value })}
                className="w-full rounded-lg border border-border bg-white px-3.5 py-2 text-sm text-surface-900 focus:outline-none focus:ring-1 focus:ring-brand"
              >
                <option value="">Select years</option>
                <option value="1-2">1 to 2 years</option>
                <option value="3-5">3 to 5 years</option>
                <option value="5-7">5 to 7 years</option>
                <option value="7+">7+ years</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-surface-900 mb-1.5">
                Current company (optional)
              </label>
              <Input
                value={formData.current_company}
                onChange={(e) => setFormData({ ...formData, current_company: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-surface-900 mb-1.5">
                Notice period
              </label>
              <select
                value={formData.notice_period}
                onChange={(e) => setFormData({ ...formData, notice_period: e.target.value })}
                className="w-full rounded-lg border border-border bg-white px-3.5 py-2 text-sm text-surface-900 focus:outline-none focus:ring-1 focus:ring-brand"
              >
                <option value="">Select notice period</option>
                <option value="Immediate">Immediate</option>
                <option value="15 days">15 days</option>
                <option value="30 days">30 days</option>
                <option value="60 days">60 days</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-surface-900 mb-1.5">
                Expected CTC (optional)
              </label>
              <Input
                value={formData.expected_ctc}
                onChange={(e) => setFormData({ ...formData, expected_ctc: e.target.value })}
              />
            </div>
          </div>

          {/* Section: A few quick questions matching PDF Page 2 */}
          <div className="space-y-4 pt-1">
            <h2 className="text-base font-bold text-surface-900">A few quick questions</h2>

            <div>
              <label className="block text-xs font-medium text-surface-900 mb-2">
                Do you have 3 or more years of Node.js experience?
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label
                  className={`flex items-center gap-2 border rounded-lg px-3.5 py-2.5 text-sm cursor-pointer transition-colors ${
                    formData.node_experience === "yes"
                      ? "border-brand bg-brand-50 text-brand-700 font-medium"
                      : "border-border text-surface-900 hover:bg-surface-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="node_exp"
                    value="yes"
                    checked={formData.node_experience === "yes"}
                    onChange={(e) => setFormData({ ...formData, node_experience: e.target.value })}
                    className="accent-brand h-4 w-4"
                  />
                  <span>Yes</span>
                </label>
                <label
                  className={`flex items-center gap-2 border rounded-lg px-3.5 py-2.5 text-sm cursor-pointer transition-colors ${
                    formData.node_experience === "no"
                      ? "border-brand bg-brand-50 text-brand-700 font-medium"
                      : "border-border text-surface-900 hover:bg-surface-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="node_exp"
                    value="no"
                    checked={formData.node_experience === "no"}
                    onChange={(e) => setFormData({ ...formData, node_experience: e.target.value })}
                    className="accent-brand h-4 w-4"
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
                  className={`flex items-center gap-2 border rounded-lg px-3.5 py-2.5 text-sm cursor-pointer transition-colors ${
                    formData.join_in_30_days === "yes"
                      ? "border-brand bg-brand-50 text-brand-700 font-medium"
                      : "border-border text-surface-900 hover:bg-surface-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="join_30"
                    value="yes"
                    checked={formData.join_in_30_days === "yes"}
                    onChange={(e) => setFormData({ ...formData, join_in_30_days: e.target.value })}
                    className="accent-brand h-4 w-4"
                  />
                  <span>Yes</span>
                </label>
                <label
                  className={`flex items-center gap-2 border rounded-lg px-3.5 py-2.5 text-sm cursor-pointer transition-colors ${
                    formData.join_in_30_days === "no"
                      ? "border-brand bg-brand-50 text-brand-700 font-medium"
                      : "border-border text-surface-900 hover:bg-surface-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="join_30"
                    value="no"
                    checked={formData.join_in_30_days === "no"}
                    onChange={(e) => setFormData({ ...formData, join_in_30_days: e.target.value })}
                    className="accent-brand h-4 w-4"
                  />
                  <span>No</span>
                </label>
              </div>
            </div>
          </div>

          {/* Consent Checkbox */}
          <div className="pt-2 flex items-start gap-3">
            <input
              type="checkbox"
              id="consent-check"
              checked={formData.consent}
              onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
              className="mt-1 h-4 w-4 rounded border-border text-brand focus:ring-brand accent-brand cursor-pointer"
            />
            <label
              htmlFor="consent-check"
              className="text-xs text-surface-700 leading-relaxed cursor-pointer"
            >
              I agree that Suffescom may store my details to consider me for this role.{" "}
              <Link
                href="#"
                className="text-brand underline hover:text-brand-700 block sm:inline font-medium"
              >
                Privacy policy
              </Link>
            </label>
          </div>
          {errors.consent && <p className="text-xs text-red-600">{errors.consent}</p>}

          {/* Submit Button: Brand Blue Button (#2F5BEA) */}
          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full py-3 text-sm font-medium rounded-lg"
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
