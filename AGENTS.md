# 🚀 Suffescom ATS Frontend Engineering Guidelines & Architecture Standards

This document defines the software engineering principles, modular architectural patterns, and code quality standards for **Suffescom ATS - Unified Frontend Application (`ats-front-end-portal`)**. Antigravity, AI agents, and all developers must strictly adhere to these guidelines across all tasks in this repository.

---

## 📌 Table of Contents
1. [Core Clean Code Principles (KISS, DRY, YAGNI)](#1-core-clean-code-principles)
2. [Dual-Product Architecture (Public Careers + Staff Workspace)](#2-dual-product-architecture-public-careers--staff-workspace)
3. [Tech Stack & Language Standard (Plain JS + Next.js + React 19)](#3-tech-stack--language-standard-plain-js--nextjs--react-19)
4. [Next.js App Router Folder Structure](#4-nextjs-app-router-folder-structure)
5. [ATS Core Domain Guardrails & Rules](#5-ats-core-domain-guardrails--rules)
6. [Redux Toolkit (RTK) & RTK Query Architecture](#6-redux-toolkit-rtk--rtk-query-architecture)
7. [UI Design System & Styling Guidelines](#7-ui-design-system--styling-guidelines)
8. [Senior QA-Minded Engineering & Testing Standards](#8-senior-qa-minded-engineering--testing-standards)
9. [Developer PR Checklist](#9-developer-pr-checklist)

---

## 1. Core Clean Code Principles

### 🔹 KISS (Keep It Simple, Stupid)
* **Rationale:** Over-engineered state managers, complex generic higher-order components (HOCs), and premature abstractions make frontends hard to debug and maintain.
* **Rule:** Favor simple, explicit, composable React components and clean custom hooks.
* **Example:** Use a direct `<ProtectedRoute allowedRoles={['admin', 'HR']}>` wrapper rather than deeply nested permission provider factories.

### 🔹 DRY (Don't Repeat Yourself)
* **Rationale:** Duplicate form controls, button styles, table headers, or API fetch calls lead to inconsistent design and fragmented error handling.
* **Rule:** Extract recurring UI patterns into atomic components (`src/components/ui/`) and reusable hooks (`src/hooks/`).
* **Example:** Use a shared `<Badge variant={status}>` instead of re-styling status pills in five different views.

### 🔹 YAGNI (You Aren't Gonna Need It)
* **Rationale:** Building UI controls for hypothetical future features clutters the UI and wastes development bandwidth.
* **Rule:** Implement strictly according to Phase 1 requirements (Careers listing, Job details, Application form, Staff login, Jobs pipeline, Candidates list with CTC masking, Interview scorecards, Staff roles).

---

## 2. Dual-Product Architecture (Public Careers + Staff Workspace)

As defined in the **Suffescom ATS Frontend UI Design Guide**, this codebase serves two distinct products under a single Next.js project:

1. **Public Careers Site (Candidates):**
   - **Characteristics:** Mobile-first, light, trustworthy, 0 login/authentication required.
   - **4-Step Flow:** Browse Careers (`/careers`) $\longrightarrow$ Job Detail (`/jobs/[slug]`) $\longrightarrow$ Application Form (`/jobs/[slug]/apply`) $\longrightarrow$ Confirmation (`/confirmation`).
   - **Rules:** No distraction headers during apply; captures `source` and `ref` query params silently into the submission payload.

2. **Staff Workspace (Employees / Recruiters):**
   - **Characteristics:** Desktop-first, dense, fast, keyboard-friendly.
   - **5 Workspace Areas:**
     - **Jobs / Pipelines:** Requisitions list and stages pipeline board.
     - **Candidates:** Candidate pipeline table with side profile drawer and strict CTC masking.
     - **Interviews:** Daily schedule, meeting links, and competency scorecards.
     - **Staff & Roles (Admin):** RBAC role assignments (`admin`, `HR`, `hiring manager`, `interviewer`).
     - **Settings:** Company templates and workspace configurations.

---

## 3. Tech Stack & Language Standard (Plain JS + Next.js + React 19)

* **Core Framework:** Next.js (App Router) with **React 19**.
* **Language Standard:** **Strictly Plain JavaScript (`.js` and `.jsx`)**.
  - **Strictly NO TypeScript:** No `.ts`, `.tsx`, or `tsconfig.json`. Path aliases configured via `jsconfig.json`.
  - Write clean, modern ES-next code with defensive null/undefined checks.
* **State Management & Data Fetching:** **Redux Toolkit (RTK) + RTK Query**.
* **Styling:** Tailwind CSS with enterprise color tokens from the ATS Design Guide (`--brand: #2F5BEA`, `--surface-muted: #F5F6F8`, `--border: #E3E5E8`).
* **Icons:** `lucide-react`.
* **Linting & Code Quality:** Biome (`biome.json`) configured for modern JavaScript/JSX.

---

## 4. Next.js App Router Folder Structure

```text
ats-front-end-portal/
├── jsconfig.json                  # Path aliases (@/*, @components/*, @store/*, etc.)
├── next.config.mjs                # Next.js config with backend API proxy rewrites
├── tailwind.config.js             # Enterprise color palette tokens
├── postcss.config.js
├── biome.json                     # Biome linter & formatter for .js / .jsx
├── AGENTS.md                      # Unified engineering guidelines
│
└── src/
    ├── app/
    │   ├── layout.jsx             # Root layout wrapping StoreProvider & globals.css
    │   ├── globals.css            # Tailwind directives & design system CSS tokens
    │   │
    │   ├── (public)/              # 🌐 Public Careers Route Group (No Login)
    │   │   ├── layout.jsx         # Clean public header & footer
    │   │   ├── page.jsx           # Redirects to /careers
    │   │   ├── careers/
    │   │   │   └── page.jsx       # Job search, department filter chips, job cards
    │   │   ├── jobs/[slug]/
    │   │   │   ├── page.jsx       # Job description, requirements, sticky apply button
    │   │   │   └── apply/
    │   │   │       └── page.jsx   # Application form with resume upload & CTC inputs
    │   │   └── confirmation/
    │   │       └── page.jsx       # Application success confirmation with ref code
    │   │
    │   └── (staff)/               # 🔐 Staff Backoffice Workspace Route Group
    │       ├── layout.jsx         # Workspace shell with Sidebar, AppHeader, ProtectedRoute
    │       ├── login/
    │       │   └── page.jsx       # Staff login screen (Email/Password)
    │       ├── dashboard/
    │       │   └── page.jsx       # Hiring overview KPIs & recent activity
    │       ├── jobs/
    │       │   └── page.jsx       # Job requisitions table & pipeline boards
    │       ├── candidates/
    │       │   └── page.jsx       # Candidate pipeline table & profile drawer (CTC masked)
    │       ├── interviews/
    │       │   └── page.jsx       # Interview schedule & competency scorecards
    │       └── users/
    │           └── page.jsx       # Staff & RBAC role console (Admin only)
    │
    ├── components/
    │   ├── ui/                    # Button.jsx, Input.jsx, Badge.jsx, Card.jsx
    │   ├── layout/                # AppHeader.jsx, Sidebar.jsx
    │   └── feedback/              # ErrorBoundary.jsx, LoadingSpinner.jsx, EmptyState.jsx
    │
    ├── constants/
    │   ├── permissions.constant.js# 4 Roles & canViewCTC() helper
    │   └── routes.constant.js     # Unified route URLs
    │
    ├── features/                  # Domain-specific helpers & views
    │   ├── auth/components/       # ProtectedRoute.jsx
    │   └── candidates/components/ # CTCMaskView.jsx (Strict CTC Guard)
    │
    └── store/                     # ⚡ Redux Toolkit & RTK Query
        ├── index.js               # configureStore & makeStore factory
        ├── StoreProvider.jsx      # Client component Redux Provider
        ├── api/
        │   ├── apiSlice.js        # Base createApi with Bearer token injection & 401 logout
        │   └── authApi.js         # Staff login, sign-out, getMe endpoints
        └── slices/
            ├── authSlice.js       # User, token, role, and localStorage synchronization
            └── uiSlice.js         # Workspace sidebar collapse & drawer state
```

---

## 5. ATS Core Domain Guardrails & Rules 🛡️

### 1. Candidate vs Staff Separation
* **Rule:** Candidates do **NOT** have accounts. They only submit applications via the public careers form (`/jobs/[slug]/apply`).
* **Staff Login:** The staff workspace (`/login`) is strictly for authorized personnel across 4 roles:
  - `admin`: Full system control and staff role assignments.
  - `HR`: Recruitment pipeline, job management, candidate drawer, and CTC viewing.
  - `hiring manager`: Review shortlisted candidates and interview scorecards (CTC is masked).
  - `interviewer`: Evaluate assigned candidates and submit scorecards (CTC is masked).

### 2. Strict CTC UI Confidentiality & Masking
* **Rule:** Candidate `current_ctc` and `expected_ctc` are visible to **HR and Admin ONLY**.
* **Frontend Enforcement:** Wrapped with `<CTCMaskView currentCtc={...} expectedCtc={...} />`. For `hiring manager` and `interviewer`, the UI displays a `Confidential (Masked)` locked indicator.

### 3. Knockout Questions Policy
* Knockout answers submitted on public forms must be **flagged** on the candidate profile, **never auto-rejected**. Rejections must be explicitly executed by HR.

### 4. Stateless Bearer JWT Token Flow
* All authenticated requests inject `Authorization: Bearer <jwt_token>`. On `401 Unauthorized`, the client dispatches `logout()` and redirects to `/login`.

---

## 6. Redux Toolkit (RTK) & RTK Query Architecture

1. **SSR-Safe Client Store Provider (`StoreProvider.jsx`):**
   * Uses `makeStore()` within `useRef` to ensure per-request or client-side singleton store creation without leaking state across SSR renders.
2. **Centralized Base API (`src/store/api/apiSlice.js`):**
   * Uses `createApi` and `fetchBaseQuery`.
   * Automatically extracts token from Redux state or `localStorage` and injects `Authorization: Bearer <token>`.
   * Intercepts `401 Unauthorized` responses and logs out gracefully.
3. **Auth Slice (`src/store/slices/authSlice.js`):**
   * Defensively checks `typeof window !== 'undefined'` before accessing `localStorage`.
   * Manages `user`, `token`, `role`, and `isAuthenticated`.

---

## 7. UI Design System & Styling Guidelines

* **Palette:**
  - Brand Primary: `#2F5BEA`
  - Body Text: `#1A1A1A`
  - Helper Text: `#5F6368`
  - Surface Background: `#F5F6F8`
  - Card Surface: `#FFFFFF`
  - Borders: `#E3E5E8`
  - Success: `#1E8E3E` | Warning: `#B06A00` | Danger: `#C5221F`
* **Zero Emojis Policy:** Emojis are strictly banned from all code, comments, and UI components. Use Lucide SVG icons.
* **No `console.log`:** Debugging logs are strictly prohibited in production code.

---

## 8. Senior QA-Minded Engineering & Testing Standards 🧪

- **Form Validation:** Inline validation on blur, upload progress for resumes, preserves input state on network errors.
- **Loading & Empty States:** Skeleton rows and clear empty states for 0 search matches or 0 pipeline candidates.
- **Accessibility:** Keyboard accessibility (Enter/Space on table rows), visible labels for inputs, modals closing on Escape.

---

## 9. Developer PR Checklist

- [ ] **Dual-Product Architecture:** Public site (`/careers`, `/jobs/*`, `/confirmation`) and Staff Workspace (`/dashboard`, `/jobs`, `/candidates`, `/interviews`, `/users`) cleanly separated in App Router route groups.
- [ ] **Strictly Plain JavaScript:** Zero `.ts` or `.tsx` files; pure `.js` and `.jsx` throughout.
- [ ] **Redux Toolkit & RTK Query:** Configured with SSR-safe `StoreProvider` and Bearer token injection.
- [ ] **CTC Masking Enforced:** Non-HR staff cannot view candidate CTC fields.
- [ ] **Zero `console.log` & Zero Emojis:** Professional enterprise quality standards maintained.
- [ ] **Build & Lint Pass:** `npm run build` and `npm run check` succeed with 0 errors.
- [ ] **No Automated `git push`:** Pushing code to remote is strictly reserved for the human developer.
