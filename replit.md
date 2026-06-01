# ExamMgr — தேர்வு மேலாண்மை

Comprehensive exam management PWA for Tamil Nadu schools with multi-role support (Admin / Staff / Student), Tamil Unicode throughout, online exam-taking, auto/manual grading, results with ranks, leaderboard, attendance, and analytics.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/exam-app run dev` — run the frontend (port assigned by workflow)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET`

## Demo Accounts

| Role    | Username | Password  |
|---------|----------|-----------|
| Admin   | admin    | admin123  |
| Staff   | staff    | staff123  |
| Student | student  | student123|

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Wouter + TanStack Query + shadcn/ui, Noto Sans Tamil font
- API: Express 5, contract-first OpenAPI spec → Orval codegen
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- Auth: token-based (base64 JSON), stored in localStorage as `exam_token`/`exam_user`

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contract)
- `lib/api-client-react/src/generated/api.ts` — generated hooks (do not edit manually)
- `lib/db/src/schema.ts` — Drizzle ORM schema
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/exam-app/src/pages/` — All frontend pages
- `artifacts/exam-app/src/components/layout/` — Sidebar nav + layout
- `artifacts/exam-app/src/lib/auth.tsx` — AuthProvider + useAuth hook
- `artifacts/exam-app/public/manifest.json` — PWA manifest

## Architecture decisions

- Contract-first: all routes defined in OpenAPI spec first, then codegen runs to produce React Query hooks and Zod types. Never edit generated files.
- Role-based nav: sidebar shows different items for admin / staff / student. UI hides destructive actions based on role.
- Auth token: encoded as base64 JSON `{id, username, role, ...}` — decoded server-side on every request via `Authorization: Bearer` header. No sessions/cookies.
- Tamil support: all entities have optional `nameTamil`/`titleTamil`/`textTamil` fields. Tamil text uses `font-['Noto_Sans_Tamil']` CSS class.
- Attendance uses bulk API: `AttendanceInput = { examId, records: [{studentId, status}] }` — one call per student.

## Product

- **Admin**: full CRUD on users, classes, subjects, exams, question bank; view all attempts, grade, publish results, send notifications, audit logs, analytics
- **Staff**: manage subjects, create/publish exams, assign questions, grade attempts, mark attendance, send notifications
- **Student**: take assigned exams (timed, auto-submit), view own results and rank on leaderboard, receive notifications

## Gotchas

- Generated query hooks use `useList*` prefix for collections (e.g. `useListExams`, `useListUsers`) and `useGet*` for single items.
- Mutations are `export const` (not `export function`) in the generated file — pattern: `useCreateExam`, `useUpdateExam`, `useDeleteExam`.
- Hooks that take an id take a `number` directly: `useGetExam(id)`, `useListExamQuestions(examId)` — not an object `{id}`.
- `useSubmitAttempt` takes `{id: number}` only (no `data` field).
- `useStartAttempt` takes `{data: {examId: number}}`.
- `useAddExamQuestions` takes `{id: examId, data: {questionIds: number[]}}`.
- `AssignmentInput` uses `studentIds: number[]` (plural) not `studentId`.
- `ListExamsParams` and `ListNotificationsParams` have no `limit` field — filter by `status`, `search`, `unread` only.
- `useGetDashboardStats`, `useGetAttempt`, `useGetExamAnalytics` — do not pass `{query: {enabled}}` since `UseQueryOptions` requires `queryKey`; call unconditionally or guard with a 0/dummy id.
- Toast import: `@/hooks/use-toast` (not `@/components/ui/use-toast`).

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
