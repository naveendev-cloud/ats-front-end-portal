"use client";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { ROUTES } from "@/constants/routes.constant";
import { useLoginMutation } from "@/store/api/authApi";
import { selectIsAuthenticated } from "@/store/slices/authSlice";
import { AlertCircle, Lock, Mail, Shield } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

export default function StaffLoginPage() {
  const router = useRouter();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const [login, { isLoading }] = useLoginMutation();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      router.replace(ROUTES.DASHBOARD);
    }
  }, [isAuthenticated, router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMessage) setErrorMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    try {
      await login(formData).unwrap();
      router.replace(ROUTES.DASHBOARD);
    } catch (err) {
      const serverMsg =
        err?.data?.message || err?.data?.error?.message || "Invalid credentials or unauthorized.";
      setErrorMessage(serverMsg);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-surface-muted px-4 py-12">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand text-white font-bold text-2xl shadow-md mb-3">
            S
          </div>
          <h1 className="text-2xl font-bold text-surface-900 tracking-tight">Suffescom ATS</h1>
          <p className="text-xs text-surface-500 mt-1">Staff Workspace & Recruitment Portal</p>
          <div className="inline-flex items-center gap-1.5 mt-2.5 px-2.5 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-[11px] font-semibold">
            <Shield className="w-3 h-3" />
            Internal Company Staff Only
          </div>
        </div>

        {/* Login Card */}
        <div className="rounded-2xl border border-border bg-white p-7 shadow-xs">
          <h2 className="text-base font-bold text-surface-900 mb-1">Sign In to Workspace</h2>
          <p className="text-xs text-surface-500 mb-5">
            Enter your staff credentials to access hiring pipelines and scorecards.
          </p>

          {errorMessage && (
            <div className="mb-5 rounded-lg bg-red-50 border border-red-200 p-3 flex items-start gap-2.5 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Staff Email Address"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="name@suffescom.com"
              value={formData.email}
              onChange={handleChange}
              leftIcon={<Mail className="w-4 h-4" />}
            />

            <Input
              label="Password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              leftIcon={<Lock className="w-4 h-4" />}
            />

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                className="w-full"
                isLoading={isLoading}
              >
                Sign In to Workspace
              </Button>
            </div>
          </form>
        </div>

        {/* Footer Link back to careers */}
        <p className="text-center text-[11px] text-surface-400 mt-6">
          Looking for job openings?{" "}
          <Link href={ROUTES.CAREERS} className="text-brand font-semibold hover:underline">
            Visit Public Careers Page
          </Link>
        </p>
      </div>
    </div>
  );
}
