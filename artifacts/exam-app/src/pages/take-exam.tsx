import { useState, useEffect, useRef } from "react";
import { useGetExam, useListExamQuestions, useStartAttempt, useSubmitAttempt } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Clock, AlertTriangle, CheckCircle, ArrowLeft, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export default function TakeExam({ id }: { id: string }) {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const examId = Number(id);
  const { data: examData, isLoading: examLoading } = useGetExam(examId);
  const { data: questionsData, isLoading: qLoading } = useListExamQuestions(examId);
  const startMut = useStartAttempt();
  const submitMut = useSubmitAttempt();

  const [phase, setPhase] = useState<"start" | "taking" | "submitted">("start");
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const exam = examData as any;
  const questions = (questionsData as any)?.questions ?? [];

  useEffect(() => {
    if (phase === "taking" && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(timerRef.current!);
            handleSubmitInternal(true);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase]);

  const handleStart = async () => {
    try {
      const res: any = await startMut.mutateAsync({ data: { examId } });
      setAttemptId(res.attempt?.id ?? res.id);
      setTimeLeft((exam?.durationMinutes ?? 60) * 60);
      setPhase("taking");
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  const handleSubmitInternal = async (auto = false) => {
    if (timerRef.current) clearInterval(timerRef.current);
    const aId = attemptId;
    if (!aId) return;
    try {
      await submitMut.mutateAsync({ id: aId });
      setPhase("submitted");
      if (!auto) toast({ title: "Exam submitted!", description: "Your answers have been recorded." });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  const setAnswer = (qId: number, val: string) => setAnswers(a => ({ ...a, [qId.toString()]: val }));
  const q = questions[current];
  const answered = Object.keys(answers).length;
  const progress = questions.length > 0 ? (answered / questions.length) * 100 : 0;
  const timerWarning = timeLeft < 300;

  if (examLoading || qLoading) return <div className="p-8 text-center text-muted-foreground">Loading exam...</div>;

  if (phase === "submitted") {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <Card className="shadow-sm text-center">
          <CardContent className="p-12">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Exam Submitted!</h2>
            <p className="text-muted-foreground mb-2">Your answers have been recorded. Results will be published by your teacher.</p>
            <p className="text-sm text-muted-foreground mb-6 font-['Noto_Sans_Tamil']">உங்கள் விடைகள் பதிவு செய்யப்பட்டன.</p>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => setLocation("/exams")}>Back to Exams</Button>
              <Button variant="outline" onClick={() => setLocation("/results")}>View Results</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (phase === "start") {
    return (
      <div className="p-6 max-w-2xl mx-auto space-y-6">
        <Button variant="ghost" size="sm" onClick={() => setLocation("/exams")} className="gap-1">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Card className="shadow-sm">
          <CardContent className="p-8">
            <h1 className="text-2xl font-bold mb-1">{exam?.title}</h1>
            {exam?.titleTamil && <p className="text-muted-foreground font-['Noto_Sans_Tamil'] mb-4">{exam.titleTamil}</p>}
            {exam?.description && <p className="text-muted-foreground mb-6">{exam.description}</p>}
            <div className="grid grid-cols-2 gap-4 mb-8">
              {[
                { label: "Total Marks", value: exam?.totalMarks },
                { label: "Passing Marks", value: exam?.passingMarks },
                { label: "Duration", value: `${exam?.durationMinutes} min` },
                { label: "Questions", value: questions.length },
              ].map(s => (
                <div key={s.label} className="bg-muted/50 rounded-lg p-4 text-center">
                  <p className="text-xl font-bold">{s.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 flex gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-800">
                <p className="font-medium">Instructions / வழிமுறைகள்</p>
                <ul className="list-disc list-inside mt-1 space-y-0.5 text-amber-700">
                  <li>Once started, the timer cannot be paused</li>
                  <li>Answers auto-submit when time expires</li>
                  <li>Answer all questions before submitting</li>
                </ul>
              </div>
            </div>
            <Button size="lg" className="w-full" onClick={handleStart} disabled={startMut.isPending}>
              {startMut.isPending ? "Starting..." : "Start Exam / தேர்வை தொடங்கு"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-4xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-bold">{exam?.title}</h2>
          <p className="text-sm text-muted-foreground">{answered} of {questions.length} answered</p>
        </div>
        <div className={`flex items-center gap-2 text-lg font-mono font-bold ${timerWarning ? "text-red-600" : "text-primary"}`}>
          <Clock className="h-5 w-5" />
          {formatTime(timeLeft)}
        </div>
      </div>
      <Progress value={progress} className="h-2" />

      <div className="flex flex-wrap gap-1.5">
        {questions.map((_: any, i: number) => (
          <button key={i} onClick={() => setCurrent(i)}
            className={`h-8 w-8 text-xs rounded font-medium border transition-colors ${
              i === current ? "bg-primary text-primary-foreground border-primary" :
              answers[questions[i]?.id?.toString()] ? "bg-green-100 text-green-700 border-green-300" :
              "bg-background border-border hover:border-primary"
            }`}>{i + 1}</button>
        ))}
      </div>

      {q && (
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-3">
              <CardTitle className="text-base font-medium flex-1">
                <span className="text-muted-foreground mr-2">Q{current + 1}.</span>
                {q.text}
              </CardTitle>
              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded shrink-0">{q.marks} marks</span>
            </div>
            {q.textTamil && <p className="text-sm text-muted-foreground font-['Noto_Sans_Tamil'] mt-1">{q.textTamil}</p>}
          </CardHeader>
          <CardContent className="space-y-2">
            {q.type === "mcq" && Array.isArray(q.options) && q.options.map((opt: any) => (
              <button key={opt.id} onClick={() => setAnswer(q.id, opt.id)}
                className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors ${
                  answers[q.id?.toString()] === opt.id
                    ? "border-primary bg-primary/10 text-primary font-medium"
                    : "border-border hover:border-primary/50 hover:bg-muted/50"
                }`}>
                <span className="font-semibold mr-2">{opt.id.toUpperCase()}.</span>{opt.text}
              </button>
            ))}
            {q.type === "true_false" && ["true", "false"].map(v => (
              <button key={v} onClick={() => setAnswer(q.id, v)}
                className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors ${
                  answers[q.id?.toString()] === v ? "border-primary bg-primary/10 text-primary font-medium" : "border-border hover:border-primary/50"
                }`}>
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
            {(q.type === "short_answer" || q.type === "essay") && (
              <Textarea
                value={answers[q.id?.toString()] ?? ""}
                onChange={e => setAnswer(q.id, e.target.value)}
                placeholder={q.type === "essay" ? "Write your detailed answer here..." : "Your answer..."}
                rows={q.type === "essay" ? 6 : 3}
                className="resize-none"
              />
            )}
          </CardContent>
        </Card>
      )}

      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Previous
        </Button>
        {current < questions.length - 1 ? (
          <Button onClick={() => setCurrent(c => c + 1)}>Next <ArrowRight className="h-4 w-4 ml-1" /></Button>
        ) : (
          <Button onClick={() => handleSubmitInternal()} disabled={submitMut.isPending} className="bg-green-600 hover:bg-green-700">
            {submitMut.isPending ? "Submitting..." : "Submit Exam"}
          </Button>
        )}
      </div>
      {current === questions.length - 1 && answered < questions.length && (
        <p className="text-xs text-amber-600 text-center">⚠ {questions.length - answered} question(s) unanswered.</p>
      )}
    </div>
  );
}
