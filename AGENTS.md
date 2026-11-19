# 🚀 Suffescom ATS Frontend Portal Engineering Guidelines & Architecture Standards

This document defines the software engineering principles, modular architectural patterns, and code quality standards for **Suffescom ATS - Staff Login & Internal Portal (`ats-front-end-portal`)**. Antigravity, AI agents, and all developers must strictly adhere to these guidelines across all tasks in this repository.

---

## 📌 Table of Contents
1. [Core Clean Code Principles (KISS, DRY, YAGNI)](#1-core-clean-code-principles)
2. [Tech Stack & Language Standard (Plain JS + React 19)](#2-tech-stack--language-standard-plain-js--react-19)
3. [Monorepo & Feature-Folder Architecture](#3-monorepo--feature-folder-architecture)
4. [SOLID Principles with ATS Frontend Examples](#4-solid-principles-with-ats-frontend-examples)
5. [ATS Staff Portal Core Domain Guardrails & Rules](#5-ats-staff-portal-core-domain-guardrails--rules)
6. [Redux Toolkit (RTK) & RTK Query Architecture](#6-redux-toolkit-rtk--rtk-query-architecture)
7. [UI Design System & Component Guidelines](#7-ui-design-system--component-guidelines)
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
* **Example:** Use a shared `<CandidateStatusBadge status={status} />` instead of re-styling status pills in five different views.

### 🔹 YAGNI (You Aren't Gonna Need It)
* **Rationale:** Building UI controls for hypothetical future features clutters the UI and wastes development bandwidth.
* **Rule:** Build strictly according to Phase 1 staff portal requirements (Staff Login, Job Management, Candidate Pipeline, Interview Scorecards, Role Management).

### 🔹 Small, Single-Responsibility Components (Ultra-Modular & Concise)
* **Rule:** Break down UI code strictly by responsibility and keep component functions concise (aim for small, readable components, ideally under 50–70 lines):
  - **Presentational / Dumb Components (`src/components/ui/`):** Purely receive props, render UI, and emit callback events (e.g. `<Button>`, `<Input>`, `<Modal>`, `<Table>`). Zero direct API or routing logic.
  - **Feature / Container Components (`src/features/*/components/`):** Assemble UI atoms, wire up RTK Query hooks, and handle local interaction state.
  - **RTK Query API Slices (`src/store/api/`):** Encapsulate all backend API endpoints, automatic cache invalidation, and optimistic updates.

---

## 2. Tech Stack & Language Standard (Plain JS + React 19)

* **Core Framework:** React 19 with Vite.
* **Language Standard:** **Strictly Plain JavaScript (`.js` and `.jsx`)**.
  - **Strictly NO TypeScript:** No `.ts`, `.tsx`, `tsconfig.json`, or TypeScript compilation overhead.
  - Write clean, well-documented JavaScript with explicit JSDoc annotations where parameter shapes clarify domain contracts.
  - Validate component props with clean default values and defensive checks.
* **State Management & Data Fetching:** **Redux Toolkit (RTK) + RTK Query**.
* **Styling:** Tailwind CSS with enterprise color tokens matching `Suffescom ATS Frontend UI Design Guide 1.pdf`.
* **Icons:** `lucide-react`.
* **Linting & Code Quality:** Biome (`biome.json`) configured for modern JavaScript/JSX.

---

## 3. Monorepo & Feature-Folder Architecture

The frontend portal is structured as **Modular Feature Folders (Vertical Slices)**. Each domain feature is self-contained with its own components, hooks, and views:

```text
src/
├── assets/                        # Static assets (logos, icons, brand illustrations)
├── config/                        # App config & environment variables (API_BASE_URL)
│   └── environment.js
├── constants/                     # Shared route paths, role definitions & permission matrices
│   ├── permissions.constant.js    # 4 Roles & Permission keys
│   └── routes.constant.js         # Navigation route paths
│
├── components/                    # 🧩 Shared Generic UI Components (Atomic)
│   ├── ui/                        # Button.jsx, Input.jsx, Modal.jsx, Badge.jsx, Table.jsx
│   ├── layout/                    # AppHeader.jsx, Sidebar.jsx, StaffLayout.jsx
│   └── feedback/                  # ErrorBoundary.jsx, LoadingSpinner.jsx, EmptyState.jsx
│
├── hooks/                         # 🪝 Global Reusable Hooks
│   ├── useDebounce.js
│   └── useLocalStorage.js
│
├── store/                         # ⚡ Redux Toolkit & RTK Query
│   ├── index.js                   # configureStore setup
│   ├── api/
│   │   ├── apiSlice.js            # Base createApi with Bearer token injection
│   │   ├── authApi.js             # Staff login, logout, session endpoints
│   │   ├── usersApi.js            # User management & role assignment endpoints
│   │   ├── jobsApi.js             # Job requisitions endpoints
│   │   └── candidatesApi.js       # Candidate pipeline endpoints
│   └── slices/
│       ├── authSlice.js           # Auth state (user, token, role, isAuthenticated)
│       └── uiSlice.js             # UI state (sidebar open, active theme, toasts)
│
└── features/                      # 🌟 Self-Contained Domain Features (Vertical Slices)
    │
    ├── auth/                      # 🔐 Staff Login & Session
    │   ├── components/            # LoginForm.jsx, ProtectedRoute.jsx
    │   ├── LoginPage.jsx          # Full staff login screen
    │   └── index.js               # Clean feature barrel exports
    │
    ├── users/                     # 👥 Staff & Roles Management (Admin Only)
    │   ├── components/            # UsersTable.jsx, RoleChangeDialog.jsx
    │   ├── UsersPage.jsx
    │   └── index.js
    │
    ├── jobs/                      # 💼 Job Requisitions & Pipeline Setup (HR & Admin)
    │   ├── components/            # JobList.jsx, JobCreateModal.jsx, StagesConfig.jsx
    │   ├── JobsPage.jsx
    │   └── index.js
    │
    └── candidates/                # 👤 Candidate Pipeline & Scorecards
        ├── components/            # PipelineKanban.jsx, CandidateModal.jsx, CTCMaskView.jsx
        ├── CandidatesPage.jsx
        └── index.js
```

### 🤝 Multi-Developer Concurrency Protocol:
1. **Feature Isolation:** Developer 1 works in `src/features/jobs/` while Developer 2 works in `src/features/candidates/`. Zero merge conflicts occur because each feature owns its components and pages.
2. **Standard Path Aliases:** Imports use clean aliases configured in `vite.config.js`:
   - `@/*` $\longrightarrow$ `src/*`
   - `@components/*` $\longrightarrow$ `src/components/*`
   - `@features/*` $\longrightarrow$ `src/features/*`
   - `@store/*` $\longrightarrow$ `src/store/*`
   - `@constants/*` $\longrightarrow$ `src/constants/*`

---

## 4. SOLID Principles with ATS Frontend Examples

| Principle | Meaning | ATS Frontend Domain Example |
| :--- | :--- | :--- |
| **S** - Single Responsibility | A component or slice must have **only one reason to change**. | `CandidateProfileModal` renders candidate details; `candidatesApi` handles candidate network fetching. |
| **O** - Open/Closed | Software entities should be **open for extension, but closed for modification**. | `<Table>` accepts a columns configuration array so new columns (stage, rating) can be added without modifying the core table implementation. |
| **L** - Liskov Substitution | Sub-components must be interchangeable with base components. | A custom `<FormInput>` can replace standard `<input>` without altering form submission behavior. |
| **I** - Interface Segregation | Components should not receive props they do not use. | Pass only `{ candidateId, name, email }` to `<CandidateHeaderCard>` rather than passing the entire massive candidate record. |
| **D** - Dependency Inversion | High-level components depend on abstractions, not direct network calls. | Components use generated RTK Query hooks (`useGetJobsQuery()`) rather than calling raw `fetch()` directly inside `useEffect`. |

---

## 5. ATS Staff Portal Core Domain Guardrails & Rules 🛡️

### 1. Staff Login Only (Candidate Login Does NOT Exist)
* **Rule:** This portal is strictly for internal company staff. Candidates do **NOT** have accounts and must **NEVER** be prompted to log in here.
* **4 Staff Roles:**
  - `admin`: Full system control, staff management, role assignment, and settings.
  - `HR`: Recruitment workflow, job creation, candidate pipeline, interview scheduling, and CTC viewing.
  - `hiring manager`: Review shortlisted candidates, interview feedback, approve requisitions (CTC is masked).
  - `interviewer`: Read assigned candidate resumes, submit interview scorecards (CTC is masked).

### 2. Strict CTC UI Confidentiality & Masking
* **Strict Confidentiality:** Candidate current CTC, expected CTC, and private recruiter notes are strictly visible to **HR and Admin ONLY**.
* **Frontend Enforcement:**
  - Never display CTC inputs or summary fields to `hiring manager` or `interviewer` roles.
  - Wrap CTC fields in role guards:
    ```jsx
    {canViewCTC(currentUser?.role) && (
      <div className="ctc-summary">
        <span>Current CTC: {candidate.current_ctc}</span>
        <span>Expected CTC: {candidate.expected_ctc}</span>
      </div>
    )}
    ```
  - Even if backend masks it as `null`, the UI must gracefully display a locked/hidden indicator or omit the section entirely for non-HR staff.

### 3. Stateless Bearer JWT Token Flow
* **Authentication Standard:** The backend uses stateless JWT Bearer tokens.
* **Header Requirement:** All authenticated API requests must include:
  ```text
  Authorization: Bearer <jwt_access_token>
  ```
* **Auto-Logout on 401 Unauthorized:** If the backend responds with `401 Unauthorized` (token expired or revoked), the RTK Query base query intercepts it, dispatches `logout()`, clears localStorage, and redirects to `/login` immediately.

### 4. Idempotent Form Submissions (Prevent Double Clicks)
* All action buttons that mutate backend state (Job Create, Publish, Role Change, Stage Move, Scorecard Submit) must show a loading spinner and be disabled immediately upon click until the request completes.

---

## 6. Redux Toolkit (RTK) & RTK Query Architecture

1. **Centralized Base API (`src/store/api/apiSlice.js`):**
   * Uses `createApi` and `fetchBaseQuery`.
   * Automatically extracts token from `getState().auth.token` or `localStorage` and injects `Authorization: Bearer <token>`.
   * Handles 401 responses globally by triggering `authSlice.actions.logout()`.

2. **Feature API Endpoints:**
   * Injected endpoints using `apiSlice.injectEndpoints({ ... })` for modularity across features.
   * Defined tag types (`Jobs`, `Candidates`, `Users`, `Auth`) for automatic cache invalidation on mutations.

3. **Auth Slice (`src/store/slices/authSlice.js`):**
   * Manages: `user`, `token`, `role`, `isAuthenticated`, `status`.
   * Actions: `setCredentials({ user, token })`, `logout()`.
   * Hydrates token from `localStorage` upon initial app load.

4. **Zero `console.log` in Production Code:**
   * Do not commit debugging `console.log` statements.
   * Use an ErrorBoundary or structured client telemetry.

5. **Zero Emojis Policy:**
   * Emojis in code, logs, and UI error states are strictly banned. Use professional SVG icons (`lucide-react`).

---

## 7. UI Design System & Component Guidelines

1. **Design System Alignment:**
   * Strictly adhere to the **Suffescom ATS UI Design Guide** (clean enterprise SaaS palette, consistent 8px spacing grid, accessible contrast ratios, and clear typographic hierarchy).
2. **Responsive Design:**
   * Sidebar navigation collapses smoothly on smaller screens.
   * Tables and Kanban boards support horizontal scrolling on viewport constraints.
3. **Accessibility (a11y):**
   * All form inputs must have associated `<label>` elements or `aria-label`.
   * Modals and dropdowns must trap focus and close gracefully on `Escape`.

---

## 8. Senior QA-Minded Engineering & Testing Standards 🧪

Whenever implementing any frontend feature or UI component, **never stop at the happy path**:

### 🔹 Mandatory Edge Cases to Handle

1. **Empty States:** When a job has 0 candidates, or the search filter yields 0 results, always show a clear `<EmptyState title="No candidates found" />` with an action button.
2. **Loading / Skeleton States:** Every list and detail view must render a skeleton placeholder while queries are fetching. Never show a jarring blank screen.
3. **Network Failure & Retry:** When the backend is offline or returns `500 Server Error`, display a friendly toast or error banner with a "Retry" button.
4. **Validation Feedback:** Display clear inline validation errors for missing email, short passwords, or invalid numeric experience ranges.

---

## 9. Developer PR Checklist

Before submitting a Pull Request or committing changes, verify:

- [ ] **Feature-Folder Encapsulation:** Code is properly organized in `src/features/<feature>/` with components, pages, and index exports.
- [ ] **Strictly Plain JavaScript:** Zero `.ts` or `.tsx` files; all code uses `.js` and `.jsx`.
- [ ] **Redux Toolkit & RTK Query:** API communication managed through RTK Query slices with automatic cache invalidation.
- [ ] **Clean Path Aliases:** Imports use clean aliases (`@components/*`, `@features/*`, `@store/*`, `@constants/*`).
- [ ] **Staff Portal Guardrails Followed:** No candidate login screens; only staff authentication with 4 roles (`admin`, `HR`, `hiring manager`, `interviewer`).
- [ ] **CTC Masking UI Guard:** Candidate CTC and private notes are hidden/omitted for non-HR roles.
- [ ] **Bearer JWT Interceptor Active:** API requests automatically carry `Authorization: Bearer <token>`.
- [ ] **No Raw `console.log` & No Emojis:** Zero debugging logs and zero multi-byte emojis in code.
- [ ] **Build & Lint Pass:** `npm run build` and `npm run check` succeed with zero errors.
- [ ] **No Automated `git push`:** Never run `git push` under any circumstance; pushing is exclusively performed manually by the developer.
