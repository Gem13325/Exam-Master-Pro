---
name: Orval hook naming conventions
description: How generated React Query hooks are named and called in this project
---

## Query hooks (export function)
- Collections: `useList*` — e.g. `useListExams`, `useListUsers`, `useListSubjects`, `useListClasses`, `useListQuestions`, `useListAttempts`, `useListResults`, `useListExamQuestions`, `useListAttendance`, `useListAuditLogs`, `useListNotifications`, `useListAssignments`
- Single items: `useGet*` — e.g. `useGetExam(id)`, `useGetAttempt(id)`, `useGetLeaderboard(params)`, `useGetDashboardStats()`, `useGetExamAnalytics(examId)`
- **ID args are positional numbers, NOT objects**: `useGetExam(42)` not `useGetExam({id: 42})`

## Mutation hooks (export const)
`useCreateExam`, `useUpdateExam`, `useDeleteExam`, `useCreateUser`, `useUpdateUser`, `useDeleteUser`, `useCreateClass`, `useUpdateClass`, `useDeleteClass`, `useCreateSubject`, `useUpdateSubject`, `useDeleteSubject`, `useCreateQuestion`, `useUpdateQuestion`, `useDeleteQuestion`, `useAddExamQuestions`, `useStartAttempt`, `useSubmitAttempt`, `useGradeAttempt`, `useMarkAttendance`, `useMarkNotificationRead`, `useMarkAllNotificationsRead`, `useCreateNotification`, `useCreateAssignment`, `useDeleteAssignment`, `usePublishExam`, `usePublishExamResults`, `useLogin`, `useLogout`, `useChangePassword`, `useResetUserPassword`

## Mutation call signatures
- `useUpdateExam.mutateAsync({ id, data: ExamInput })`
- `useDeleteExam.mutateAsync({ id })`
- `useAddExamQuestions.mutateAsync({ id: examId, data: { questionIds: number[] } })`
- `useStartAttempt.mutateAsync({ data: { examId } })`
- `useSubmitAttempt.mutateAsync({ id: attemptId })` — NO data field
- `useGradeAttempt.mutateAsync({ id, data: { grades: [...] } })`
- `useMarkNotificationRead.mutateAsync({ id })`
- `useMarkAllNotificationsRead.mutateAsync(undefined)`

## `enabled` option gotcha
`UseQueryOptions` requires `queryKey` — passing `{ query: { enabled: bool } }` causes TS2741.
**Fix**: call hooks unconditionally; guard display in JSX instead. Or use 0/dummy id and check for data.

## Toast import
`import { useToast } from "@/hooks/use-toast"` — NOT `@/components/ui/use-toast`

**Why:** Orval generates query hooks as `export function` and mutation hooks as `export const`. The naming prefix (List vs Get) follows the OpenAPI `operationId`. Positional id args reflect the generated function signature.
