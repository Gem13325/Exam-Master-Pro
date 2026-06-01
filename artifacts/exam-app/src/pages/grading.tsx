import { useGetAttempt, useGradeAttempt } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";

function useQueryParam(key: string) {
  const search = typeof window !== "undefined" ? window.location.search : "";
  return new URLSearchParams(search).get(key);
}

export default function Grading() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const attemptIdParam = useQueryParam("attemptId");
  const [manualGrades, setManualGrades] = useState<Record<number, { marksAwarded: string; feedback: string }>>({});

  const attemptId = attemptIdParam ? Number(attemptIdParam) : null;
  const { data: attemptData, isLoading } = useGetAttempt(attemptId ?? 0);
  const gradeMut = useGradeAttempt();

  const attempt = (attemptData as any)?.attempt;
  const existingGrades: any[] = (attemptData as any)?.grades ?? [];
  const questions: any[] = (attemptData as any)?.questions ?? [];

  const getGradeEntry = (qId: number) => {
    if (manualGrades[qId]) return manualGrades[qId];
    const existing = existingGrades.find((g: any) => g.questionId === qId);
    return existing ? { marksAwarded: existing.marksAwarded?.toString() ?? "0", feedback: existing.feedback || "" } : { marksAwarded: "0", feedback: "" };
  };

  const setGradeEntry = (qId: number, field: "marksAwarded" | "feedback", value: string) => {
    setManualGrades(g => ({ ...g, [qId]: { ...getGradeEntry(qId), [field]: value } }));
  };

  const handleSubmitGrades = async () => {
    if (!attemptId) return;
    const gradeList = questions.map((q: any) => {
      const g = getGradeEntry(q.id);
      return { questionId: q.id, marksAwarded: Number(g.marksAwarded), feedback: g.feedback || undefined };
    });
    try {
      await gradeMut.mutateAsync({ id: attemptId, data: { grades: gradeList } });
      toast({ title: "Grades saved!" });
      setLocation("/attempts");
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  if (!attemptId) {
    return (
      <div className="p-6 max-w-4xl mx-auto text-center p-12 text-muted-foreground">
        <p>Select an attempt to grade from the Attempts page.</p>
        <Button className="mt-4" onClick={() => setLocation("/attempts")}>Go to Attempts</Button>
      </div>
    );
  }

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading...</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/attempts")}><ArrowLeft className="h-4 w-4" /></Button>
        <div>
          <h1 className="text-2xl font-bold">Grade Attempt #{attemptId}</h1>
          {attempt && <p className="text-muted-foreground text-sm mt-0.5">Student: {attempt.studentName} · Score: {attempt.score ?? "Ungraded"}</p>}
        </div>
      </div>

      {questions.length === 0 ? (
        <div className="p-8 text-center text-muted-foreground">No questions found for this attempt.</div>
      ) : (
        <div className="space-y-4">
          {questions.map((q: any, idx: number) => {
            const studentAnswer = attempt?.answers?.[q.id?.toString()] || "No answer provided";
            const gradeEntry = getGradeEntry(q.id);
            const isAutoGraded = q.type === "mcq" || q.type === "true_false";
            const isCorrect = isAutoGraded && studentAnswer === q.correctAnswer;

            return (
              <Card key={q.id} className="shadow-sm">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-3">
                    <CardTitle className="text-base font-medium">
                      <span className="text-muted-foreground text-sm mr-2">Q{idx + 1}.</span>{q.text}
                    </CardTitle>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-muted-foreground">{q.marks} marks</span>
                      {isAutoGraded && (
                        <Badge variant={isCorrect ? "default" : "destructive"} className="text-xs">
                          {isCorrect ? "✓ Correct" : "✗ Wrong"}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {q.textTamil && <p className="text-sm text-muted-foreground font-['Noto_Sans_Tamil']">{q.textTamil}</p>}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-blue-50 rounded p-3">
                      <p className="text-xs font-medium text-blue-700 mb-1">Student Answer</p>
                      <p className="text-sm">{studentAnswer}</p>
                    </div>
                    {q.correctAnswer && (
                      <div className="bg-green-50 rounded p-3">
                        <p className="text-xs font-medium text-green-700 mb-1">Correct Answer</p>
                        <p className="text-sm">{q.correctAnswer}</p>
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Marks Awarded (max {q.marks})</Label>
                      <Input type="number" min="0" max={q.marks} value={gradeEntry.marksAwarded}
                        onChange={e => setGradeEntry(q.id, "marksAwarded", e.target.value)}
                        disabled={isAutoGraded} className={isAutoGraded ? "bg-muted" : ""} />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Feedback (optional)</Label>
                      <Input value={gradeEntry.feedback} onChange={e => setGradeEntry(q.id, "feedback", e.target.value)} placeholder="Feedback..." />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setLocation("/attempts")}>Cancel</Button>
            <Button onClick={handleSubmitGrades} disabled={gradeMut.isPending} className="gap-2">
              <CheckCircle className="h-4 w-4" />
              {gradeMut.isPending ? "Saving..." : "Save Grades"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
