"use client";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { ROLES, ROLE_DISPLAY } from "@/constants/permissions.constant";
import { ROUTES } from "@/constants/routes.constant";
import { useGetSessionQuery, useLoginMutation, useSignInSocialMutation } from "@/store/api/authApi";
import { selectCurrentRole, selectIsAuthenticated } from "@/store/slices/authSlice";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Globe,
  Info,
  Lock,
  Mail,
  Shield,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useSelector } from "react-redux";

function GoogleIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

function getSafeRedirectPath(from) {
  if (!from || typeof from !== "string") return null;
  return from.startsWith("/") && !from.startsWith("//") ? from : null;
}

const ENABLE_DEMO_LOGIN =
  process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_ENABLE_DEMO_LOGIN === "true";

// Quick-fill credentials for local dev testing when explicitly enabled
const DEMO_ACCOUNTS = ENABLE_DEMO_LOGIN
  ? [
      {
        role: ROLES.ADMIN,
        label: "Admin Demo",
        email: process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL || "admin@example.com",
        password: process.env.NEXT_PUBLIC_DEMO_PASSWORD || "",
        accessHint: "Full access (Dashboard, Jobs, Candidates, Interviews, Staff & Roles)",
        badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
      },
      {
        role: ROLES.HR,
        label: "HR Demo",
        email: process.env.NEXT_PUBLIC_DEMO_HR_EMAIL || "hr@example.com",
        password: process.env.NEXT_PUBLIC_DEMO_PASSWORD || "",
        accessHint: "Full HR access (Dashboard, Jobs, Full CTC Candidates, Interviews, Reports)",
        badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
      },
      {
        role: ROLES.INTERVIEWER,
        label: "Interviewer Demo",
        email: process.env.NEXT_PUBLIC_DEMO_INTERVIEWER_EMAIL || "interviewer@example.com",
        password: process.env.NEXT_PUBLIC_DEMO_PASSWORD || "",
        accessHint: "Assigned Candidates (CTC Masked), Interview scorecards only",
        badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
      },
    ]
  : [];

function StaffLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const currentRole = useSelector(selectCurrentRole);
  const [login, { isLoading }] = useLoginMutation();
  const [signInSocial, { isLoading: isSSOLoading }] = useSignInSocialMutation();
  const [ssoPendingNotice, setSsoPendingNotice] = useState(false);

  // Auto-check active session if user was redirected from SSO
  useGetSessionQuery(undefined, { skip: isAuthenticated });

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [selectedDemoRole, setSelectedDemoRole] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  // Show OAuth callback errors redirected from backend /api/auth/callback/*
  useEffect(() => {
    const urlError = searchParams?.get("error");
    if (!urlError) return;
    const friendlyMap = {
      unable_to_create_user:
        "Only company staff email addresses are permitted to access this workspace.",
      state_mismatch: "Login session expired. Please try signing in again.",
      access_denied: "Google sign-in was cancelled.",
    };
    setErrorMessage(friendlyMap[urlError] || urlError);
  }, [searchParams]);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const from = getSafeRedirectPath(searchParams?.get("from"));
      if (from) {
        router.replace(from);
      } else if (currentRole === ROLES.INTERVIEWER) {
        router.replace(ROUTES.INTERVIEWS);
      } else {
        router.replace(ROUTES.JOBS);
      }
    }
  }, [isAuthenticated, currentRole, router, searchParams]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMessage) setErrorMessage("");
  };

  const handleSelectDemo = (acc) => {
    setSelectedDemoRole(acc.role);
    setFormData({
      email: acc.email,
      password: acc.password,
    });
    if (errorMessage) setErrorMessage("");
  };

  const handleSSOLogin = async () => {
    try {
      const callbackURL = `${window.location.origin}${ROUTES.JOBS}?view=directory`;
      const res = await signInSocial({ provider: "google", callbackURL }).unwrap();
      if (res?.url) {
        window.location.href = res.url;
      }
    } catch (err) {
      const code = err?.data?.code;
      const msg = err?.data?.message || err?.message;
      if (code === "PROVIDER_NOT_FOUND") {
        setSsoPendingNotice(true);
      } else {
        setErrorMessage(msg || "Failed to initialize SSO authentication.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    try {
      const result = await login(formData).unwrap();
      const userRole = result?.user?.role;

      // Smart redirection based on logged-in role
      const from = getSafeRedirectPath(searchParams?.get("from"));
      if (from) {
        router.replace(from);
      } else if (userRole === ROLES.INTERVIEWER) {
        router.replace(ROUTES.INTERVIEWS);
      } else {
        router.replace(ROUTES.JOBS);
      }
    } catch (err) {
      const serverMsg =
        err?.data?.message || err?.data?.error?.message || "Invalid credentials or unauthorized.";
      setErrorMessage(serverMsg);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-slate-100 px-4 py-12 font-sans selection:bg-blue-100 selection:text-blue-900 relative">
      <div className="relative z-10 w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-7">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white font-extrabold text-xl shadow-xs mb-3.5">
            S
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Suffescom ATS
          </h1>
          <p className="text-xs text-slate-600 mt-1.5 font-medium">
            Enterprise recruitment &amp; pipeline operations
          </p>
          <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold shadow-2xs">
            <Shield className="w-3.5 h-3.5 text-blue-600" />
            <span>Authorized staff environment</span>
          </div>
        </div>

        {/* Modern Login Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-9 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 tracking-tight mb-1">
            Sign in to workspace
          </h2>
          <p className="text-xs text-slate-500 mb-5 font-normal">
            Enter your credentials to access role-specific pipelines and candidate evaluations.
          </p>

          {errorMessage && (
            <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 p-3.5 flex items-start gap-2.5 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* SSO / Google Workspace Sign-In Button */}
          <div className="mb-4">
            <button
              type="button"
              onClick={handleSSOLogin}
              disabled={isSSOLoading}
              className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 border border-slate-200 rounded-xl bg-slate-50 hover:bg-slate-100 active:scale-[0.99] text-xs font-semibold text-slate-700 shadow-2xs transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <GoogleIcon className="w-4 h-4 shrink-0" />
              <span>
                {isSSOLoading
                  ? "Connecting to Google SSO..."
                  : "Sign in with Google Workspace (SSO)"}
              </span>
            </button>
          </div>

          {ssoPendingNotice && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50/90 p-3.5 text-xs text-amber-900">
              <div className="flex items-start gap-2.5">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1.5 flex-1">
                  <p className="font-semibold text-amber-950">SSO configured</p>
                  <p className="text-xs text-amber-800 leading-relaxed">
                    Google OAuth is wired via Better Auth. Supply credentials in backend .env to
                    enable.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Divider */}
          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-2.5 text-slate-400 font-medium">
                Or continue with email
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Staff email address"
              name="email"
              type="email"
              required
              placeholder="e.g. naveen.dev@suffescom.co.in"
              value={formData.email}
              onChange={handleChange}
              leftIcon={<Mail className="w-4 h-4 text-slate-400" />}
            />

            <div>
              <Input
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                placeholder="Enter workspace password"
                value={formData.password}
                onChange={handleChange}
                leftIcon={<Lock className="w-4 h-4 text-slate-400" />}
                rightIcon={
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
              />
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isLoading}
                className="w-full font-semibold shadow-sm active:scale-[0.99] cursor-pointer"
              >
                Sign in to workspace
                <ArrowRight className="w-3.5 h-3.5 ml-1.5 text-white/90" />
              </Button>
            </div>
          </form>

          {/* Quick Demo Role Switcher */}
          {ENABLE_DEMO_LOGIN && DEMO_ACCOUNTS.length > 0 && (
            <div className="mt-6 pt-5 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-slate-700">Quick test accounts</span>
                <span className="text-[11px] text-slate-400 font-medium">Click to autofill</span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {DEMO_ACCOUNTS.map((acc) => {
                  const isSelected = selectedDemoRole === acc.role;
                  return (
                    <button
                      key={acc.role}
                      type="button"
                      onClick={() => handleSelectDemo(acc)}
                      className={`p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                        isSelected
                          ? "border-blue-600 bg-blue-50/80 shadow-xs ring-1 ring-blue-600"
                          : "border-slate-200 bg-slate-50/60 hover:bg-slate-100 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-slate-900 block leading-tight truncate">
                          {acc.label}
                        </span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                      </div>
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border ${acc.badgeClass}`}
                      >
                        {acc.role}
                      </span>
                    </button>
                  );
                })}
              </div>

              {selectedDemoRole && (
                <div className="mt-3 p-2.5 rounded-xl bg-slate-100/80 border border-slate-200 text-xs text-slate-600 leading-normal">
                  <span className="font-semibold text-slate-900">Module access: </span>
                  {DEMO_ACCOUNTS.find((a) => a.role === selectedDemoRole)?.accessHint}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Link to public careers */}
        <p className="text-center text-xs text-slate-500 mt-6">
          Looking for job openings?{" "}
          <Link href={ROUTES.CAREERS} className="text-blue-600 font-semibold hover:underline">
            Visit public careers
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function StaffLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-xs text-slate-400">
          Loading workspace portal...
        </div>
      }
    >
      <StaffLoginContent />
    </Suspense>
  );
}
