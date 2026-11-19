"use client";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { ROLES, ROLE_DISPLAY } from "@/constants/permissions.constant";
import { ROUTES } from "@/constants/routes.constant";
import { useGetSessionQuery, useLoginMutation, useSignInSocialMutation } from "@/store/api/authApi";
import { selectCurrentRole, selectIsAuthenticated } from "@/store/slices/authSlice";
import {
  AlertCircle,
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

// Quick-fill credentials for team testing and role demonstration
const DEMO_ACCOUNTS = [
  {
    role: ROLES.ADMIN,
    label: "Admin Lead",
    email: "admin@suffescom.com",
    password: "Password@12345",
    accessHint: "Full access (Dashboard, Jobs, Candidates, Interviews, Staff & Roles)",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    role: ROLES.HR,
    label: "HR Recruiter",
    email: "hr@suffescom.com",
    password: "Password@12345",
    accessHint: "Dashboard, Jobs, Full CTC Candidates, Interviews, Reports",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    role: ROLES.HIRING_MANAGER,
    label: "Hiring Manager",
    email: "manager@suffescom.com",
    password: "Password@12345",
    accessHint: "Jobs review, Candidates (CTC Masked), Interviews, Reports",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    role: ROLES.INTERVIEWER,
    label: "Interviewer",
    email: "interviewer@suffescom.com",
    password: "Password@12345",
    accessHint: "Assigned Candidates (CTC Masked), Interview scorecards only",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
];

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

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const from = searchParams?.get("from");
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
    if (ssoPendingNotice) setSsoPendingNotice(false);
  };

  const handleSelectDemo = (acc) => {
    setSelectedDemoRole(acc.role);
    setFormData({
      email: acc.email,
      password: acc.password,
    });
    if (errorMessage) setErrorMessage("");
    if (ssoPendingNotice) setSsoPendingNotice(false);
  };

  const handleSSOLogin = async () => {
    setErrorMessage("");
    setSsoPendingNotice(false);
    try {
      const callbackURL = `${window.location.origin}/dashboard`;
      const res = await signInSocial({ provider: "google", callbackURL }).unwrap();
      if (res?.url) {
        window.location.href = res.url;
      } else {
        setErrorMessage("SSO provider did not return an authorization URL.");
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
      const from = searchParams?.get("from");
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
    <div className="min-h-screen flex flex-col justify-center items-center bg-surface-muted/60 px-4 py-10 font-sans">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand text-white font-bold text-xl shadow-xs mb-3">
            S
          </div>
          <h1 className="text-2xl font-bold text-surface-900 tracking-tight">Suffescom ATS</h1>
          <p className="text-xs text-surface-500 mt-1">Staff Workspace & Recruitment Portal</p>
          <div className="inline-flex items-center gap-1.5 mt-2.5 px-2.5 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand text-[11px] font-semibold">
            <Shield className="w-3.5 h-3.5" />
            Internal Company Staff Only
          </div>
        </div>

        {/* Login Card */}
        <div className="rounded-2xl border border-border bg-white p-7 shadow-xs">
          <h2 className="text-base font-bold text-surface-900 mb-1">Sign In to Workspace</h2>
          <p className="text-xs text-surface-500 mb-5">
            Enter your staff credentials to access role-specific pipelines and modules.
          </p>

          {errorMessage && (
            <div className="mb-5 rounded-lg bg-red-50 border border-red-200 p-3 flex items-start gap-2.5 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* SSO / Google Workspace Sign-In Button */}
          <div className="mb-4">
            <button
              type="button"
              onClick={handleSSOLogin}
              disabled={isSSOLoading}
              className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 border border-surface-300 rounded-xl bg-white hover:bg-surface-50 active:bg-surface-100 text-xs font-semibold text-surface-800 shadow-2xs transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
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
                  <p className="font-semibold text-amber-950">SSO Configured & Ready</p>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    Google OAuth is wired via Better Auth. To enable live Google login in
                    production, supply{" "}
                    <code className="bg-amber-100/80 px-1 py-0.2 rounded font-mono text-[10px]">
                      GOOGLE_CLIENT_ID
                    </code>{" "}
                    and{" "}
                    <code className="bg-amber-100/80 px-1 py-0.2 rounded font-mono text-[10px]">
                      GOOGLE_CLIENT_SECRET
                    </code>{" "}
                    in the backend{" "}
                    <code className="bg-amber-100/80 px-1 py-0.2 rounded font-mono text-[10px]">
                      .env
                    </code>
                    .
                  </p>
                  <div className="pt-2 border-t border-amber-200/80 flex items-center justify-between">
                    <span className="text-[10px] text-amber-800 font-medium">
                      Or simulate SSO login:
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSelectDemo(DEMO_ACCOUNTS[0])}
                      className="text-[10px] font-bold text-amber-950 underline hover:text-black cursor-pointer"
                    >
                      Autofill Admin SSO Account &rarr;
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Divider */}
          <div className="relative mb-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase">
              <span className="bg-white px-2.5 text-surface-400 font-medium tracking-wider">
                Or continue with password
              </span>
            </div>
          </div>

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

            <div>
              <Input
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="Password@12345"
                value={formData.password}
                onChange={handleChange}
                leftIcon={<Lock className="w-4 h-4" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="cursor-pointer text-surface-400 hover:text-surface-700 focus:outline-none"
                    aria-label={showPassword ? "Hide password" : "Show password"}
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
                className="w-full text-xs font-semibold py-2.5"
                isLoading={isLoading}
              >
                Sign In to Workspace
              </Button>
            </div>
          </form>

          {/* Quick Demo Role Switcher */}
          <div className="mt-6 pt-5 border-t border-border/80">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-surface-500 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-brand" />
                Quick Test Role Accounts
              </span>
              <span className="text-[10px] text-surface-400">Click to autofill</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => {
                const isSelected = selectedDemoRole === acc.role;
                return (
                  <button
                    key={acc.role}
                    type="button"
                    onClick={() => handleSelectDemo(acc)}
                    className={`p-2 rounded-lg text-left border transition-all cursor-pointer ${
                      isSelected
                        ? "border-brand bg-brand-50/60 ring-1 ring-brand"
                        : "border-border bg-surface-50/50 hover:bg-surface-100 hover:border-surface-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-surface-900 block leading-tight">
                        {acc.label}
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-brand shrink-0" />}
                    </div>
                    <span
                      className={`inline-block mt-1 px-1.5 py-0.2 rounded text-[9px] font-semibold border ${acc.badgeClass}`}
                    >
                      {acc.role}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedDemoRole && (
              <div className="mt-3 p-2.5 rounded-lg bg-surface-100/70 border border-surface-200 text-[11px] text-surface-600 leading-normal">
                <span className="font-semibold text-surface-900">Module Access: </span>
                {DEMO_ACCOUNTS.find((a) => a.role === selectedDemoRole)?.accessHint}
              </div>
            )}
          </div>
        </div>

        {/* Footer Link to public careers */}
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

export default function StaffLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-xs text-surface-400">
          Loading workspace portal...
        </div>
      }
    >
      <StaffLoginContent />
    </Suspense>
  );
}
