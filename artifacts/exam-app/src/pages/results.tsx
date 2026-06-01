import { useListResults, useListExams } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Award } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/auth";

function gradeColor(g: string) {
  const map: Record<string, string> = { "A+": "bg-green-100 text-green-800", A: "bg-green-100 text-green-700", B: "bg-blue-100 text-blue-700", C: "bg-yellow-100 text-yellow-700", D: "bg-orange-100 text-orange-700", F: "bg-red-100 text-red-700" };
  return map[g] || "bg-gray-100 text-gray-700";
}

function rankIcon(rank: number) {
  if (rank === 1) return "🥇";
  if (rank === 2) return "🥈";
  if (rank === 3) return "🥉";
  return `#${rank}`;
}

export default function Results() {
  const { isStudent, user } = useAuth();
  const [examFilter, setExamFilter] = useState("all");

  const params: any = {};
  if (examFilter !== "all") params.examId = Number(examFilter);
  if (isStudent) params.studentId = user?.id;

  const { data, isLoading } = useListResults(params);
  const { data: examsData } = useListExams();

  const results = (data as any)?.results ?? [];

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Results / முடிவுகள்</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{results.length} results</p>
        </div>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <Select value={examFilter} onValueChange={setExamFilter}>
            <SelectTrigger className="w-64"><SelectValue placeholder="Filter by exam" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All exams</SelectItem>
              {(examsData as any)?.exams?.map((e: any) => (
                <SelectItem key={e.id} value={e.id.toString()}>{e.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading...</div>
          ) : !results.length ? (
            <div className="p-12 text-center text-muted-foreground">
              <Award className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>No results published yet.</p>
            </div>
          ) : (
            <>
              {results.length > 0 && examFilter !== "all" && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 border-b">
                  <div className="text-center"><p className="text-2xl font-bold">{results.length}</p><p className="text-xs text-muted-foreground">Students</p></div>
                  <div className="text-center"><p className="text-2xl font-bold">{Math.round(results.reduce((s: number, r: any) => s + Number(r.percentage), 0) / results.length)}%</p><p className="text-xs text-muted-foreground">Avg Score</p></div>
                  <div className="text-center"><p className="text-2xl font-bold text-green-600">{results.filter((r: any) => r.isPassed).length}</p><p className="text-xs text-muted-foreground">Passed</p></div>
                  <div className="text-center"><p className="text-2xl font-bold text-red-600">{results.filter((r: any) => !r.isPassed).length}</p><p className="text-xs text-muted-foreground">Failed</p></div>
                </div>
              )}
              <div className="divide-y">
                {results.map((r: any) => (
                  <div key={r.id} className="flex items-center justify-between px-6 py-3 hover:bg-muted/40">
                    <div className="flex items-center gap-4">
                      <span className="text-xl w-10 text-center">{rankIcon(r.rank)}</span>
                      <div>
                        <p className="font-medium text-sm">{r.studentName || `Student #${r.studentId}`}</p>
                        {r.studentNameTamil && <p className="text-xs text-muted-foreground font-['Noto_Sans_Tamil']">{r.studentNameTamil}</p>}
                        {examFilter === "all" && <p className="text-xs text-muted-foreground">{r.examTitle}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="font-bold">{r.score}/{r.totalMarks}</p>
                        <p className="text-xs text-muted-foreground">{Number(r.percentage).toFixed(1)}%</p>
                      </div>
                      <span className={`text-sm font-bold px-2 py-1 rounded ${gradeColor(r.grade)}`}>{r.grade}</span>
                      <Badge variant={r.isPassed ? "default" : "destructive"} className="text-xs">{r.isPassed ? "Pass" : "Fail"}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
