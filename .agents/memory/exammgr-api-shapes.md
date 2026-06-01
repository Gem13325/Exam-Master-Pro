---
name: ExamMgr API input shapes
description: Non-obvious input type shapes for key mutations in the ExamMgr app
---

## AssignmentInput
```ts
{ examId: number; studentIds: number[]; classId?: number }
```
Note: `studentIds` is an **array** (plural) — NOT `studentId: number`.

## AttendanceInput (bulk)
```ts
{ examId: number; records: { studentId: number; status: string }[] }
```
Single-student attendance still uses the bulk API — wrap in a one-item array.

## StartAttemptInput
```ts
{ examId: number }
```
Call: `useStartAttempt.mutateAsync({ data: { examId } })`

## ExamQuestionsInput (add questions to exam)
```ts
{ questionIds: number[] }
```
Call: `useAddExamQuestions.mutateAsync({ id: examId, data: { questionIds: [qId] } })`
Note: no `removeExamQuestion` mutation exists in the generated API.

## ListExamsParams / ListNotificationsParams
- `ListExamsParams`: `{ classId?, subjectId?, status?, search? }` — no `limit`
- `ListNotificationsParams`: `{ unread? }` — no `limit`

**Why:** These shapes come from the OpenAPI spec (`lib/api-spec/openapi.yaml`) and are not always obvious. Mismatches cause silent runtime errors or TS errors that block the build.
