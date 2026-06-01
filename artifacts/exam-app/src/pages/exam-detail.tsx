import { useGetExam, useListExamQuestions, useAddExamQuestions, useListQuestions, useUpdateExam } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Clock, BookOpen, Plus, ArrowLeft, Play } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Link, useLocation } from "wouter";
import { useState } from "react";

const statusColors: Record<string, any> = { draft: "secondary", published: "default", completed: "outline", results_published: "default" };
const typeColors: Record<string, string> = { mcq: "bg-blue-100 text-blue-700", true_false: "bg-purple-100 text-purple-700", short_answer: "bg-green-100 text-green-700", essay: "bg-amber-100 text-amber-700" };
const diffColors: Record<string, string> = { easy: "text-green-600", medium: "text-amber-600", hard: "text-red-600" };

export default function ExamDetail({ id }: { id: string }) {
  const { isAdmin, isStaff, isStudent } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [addingQ, setAddingQ] = useState(false);
  const [selectedQ, setSelectedQ] = useState("");

  const examId = Number(id);
  const { data: examData, isLoading, refetch } = useGetExam(examId);
  const { data: questionsData, refetch: refetchQs } = useListExamQuestions(examId);
  const { data: bankData } = useListQuestions({ limit: 100 });
  const addQMut = useAddExamQuestions();
  const updateMut = useUpdateExam();

  const exam = examData as any;
  const questions = (questionsData as any)?.questions ?? [];

  const existingIds = new Set(questions.map((q: any) => q.id));
  const availableQuestions = (bankData as any)?.questions?.filter((q: any) => !existingIds.has(q.id)) ?? [];

  const handleAddQuestion = () => {
    if (!selectedQ) return;
    addQMut.mutateAsync({ id: examId, data: { questionIds: [Number(selectedQ)] } }).then(() => {
      toast({ title: "Question added" }); setSelectedQ(""); refetchQs();
    }).catch((e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }));
  };

  const handlePublish = (status: string) => {
    updateMut.mutateAsync({ id: examId, data: { status: status as any } }).then(() => {
      toast({ title: `Exam ${status}` }); refetch();
    }).catch((e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }));
  };

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading...</div>;
  if (!exam) return <div className="p-8 text-center text-muted-foreground">Exam not found.</div>;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/exams")}><ArrowLeft className="h-4 w-4" /></Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{exam.title}</h1>
          {exam.titleTamil && <p className="text-muted-foreground font-['Noto_Sans_Tamil']">{exam.titleTamil}</p>}
        </div>
        <Badge variant={statusColors[exam.status]}>{exam.status}</Badge>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Marks", value: exam.totalMarks },
          { label: "Passing Marks", value: exam.passingMarks },
          { label: "Duration", value: `${exam.durationMinutes} min` },
          { label: "Questions", value: questions.length },
        ].map(s => (
          <Card key={s.label} className="shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {exam.description && (
        <Card className="shadow-sm"><CardContent className="p-4 text-sm text-muted-foreground">{exam.description}</CardContent></Card>
      )}

      <div className="flex flex-wrap gap-2">
        {isStudent && exam.status === "published" && (
          <Link href={`/take-exam/${exam.id}`}>
            <Button className="gap-2"><Play className="h-4 w-4" /> Start Exam</Button>
          </Link>
        )}
        {(isAdmin || isStaff) && exam.status === "draft" && (
          <Button onClick={() => handlePublish("published")}>Publish Exam</Button>
        )}
        {(isAdmin || isStaff) && exam.status === "published" && (
          <Button variant="outline" onClick={() => handlePublish("completed")}>Mark Completed</Button>
        )}
        {(isAdmin || isStaff) && exam.status === "completed" && (
          <Button onClick={() => handlePublish("results_published")}>Publish Results</Button>
        )}
        {(exam.status === "results_published" || exam.status === "completed") && (
          <Link href={`/results?examId=${exam.id}`}>
            <Button variant="outline">View Results</Button>
          </Link>
        )}
      </div>

      {(isAdmin || isStaff) && (
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Questions / வினாக்கள்</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setAddingQ(!addingQ)} className="gap-1">
                <Plus className="h-4 w-4" /> Add Question
              </Button>
            </div>
          </CardHeader>
          {addingQ && (
            <div className="px-6 pb-4 flex gap-2">
              <Select value={selectedQ} onValueChange={setSelectedQ}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select a question from bank..." />
                </SelectTrigger>
                <SelectContent>
                  {availableQuestions.map((q: any) => (
                    <SelectItem key={q.id} value={q.id.toString()}>
                      [{q.type}] {q.text.slice(0, 60)}{q.text.length > 60 ? "..." : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={handleAddQuestion} disabled={!selectedQ || addQMut.isPending}>Add</Button>
            </div>
          )}
          <CardContent className="p-0">
            {questions.length === 0 ? (
              <div className="px-6 py-8 text-center text-muted-foreground text-sm">No questions assigned yet.</div>
            ) : (
              <div className="divide-y">
                {questions.map((q: any, idx: number) => (
                  <div key={q.id} className="flex items-start gap-3 px-6 py-3">
                    <span className="text-sm font-mono text-muted-foreground w-6 shrink-0 mt-0.5">{idx + 1}.</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{q.text}</p>
                      {q.textTamil && <p className="text-xs text-muted-foreground font-['Noto_Sans_Tamil'] mt-0.5">{q.textTamil}</p>}
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className={`text-xs px-1.5 py-0.5 rounded ${typeColors[q.type] || "bg-gray-100 text-gray-700"}`}>{q.type}</span>
                        <span className={`text-xs font-medium ${diffColors[q.difficulty]}`}>{q.difficulty}</span>
                        <span className="text-xs text-muted-foreground">{q.marks} marks</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {isStudent && (
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <BookOpen className="h-5 w-5 text-primary" />
              <div>
                <p className="font-medium">Exam has {questions.length} questions</p>
                <p className="text-sm text-muted-foreground">Duration: {exam.durationMinutes} min · Total: {exam.totalMarks} marks · Passing: {exam.passingMarks} marks</p>
              </div>
            </div>
            {exam.scheduledAt && (
              <p className="text-sm text-muted-foreground mt-3 flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                Scheduled: {new Date(exam.scheduledAt).toLocaleString("en-IN")}
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
