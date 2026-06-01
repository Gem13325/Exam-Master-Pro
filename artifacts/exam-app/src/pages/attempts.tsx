import { useListAttempts, useListExams } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GraduationCap, Clock } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useAuth } from "@/lib/auth";

const statusColor: Record<string, any> = { in_progress: "secondary", submitted: "default", graded: "default" };

export default function Attempts() {
  const { isAdmin, isStaff } = useAuth();
  const [examFilter, setExamFilter] = useState("all");

  const { data, isLoading } = useListAttempts({ examId: examFilter === "all" ? undefined : Number(examFilter) });
  const { data: examsData } = useListExams();

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Attempts / முயற்சிகள்</h1>
        <p className="text-muted-foreground text-sm mt-0.5">All student exam attempts</p>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <Select value={examFilter} onValueChange={setExamFilter}>
            <SelectTrigger className="w-56"><SelectValue placeholder="Filter by exam" /></SelectTrigger>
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
          ) : !(data as any)?.attempts?.length ? (
            <div className="p-12 text-center text-muted-foreground">
              <GraduationCap className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>No attempts found.</p>
            </div>
          ) : (
            <div className="divide-y">
              {(data as any).attempts.map((a: any) => (
                <div key={a.id} className="flex items-center justify-between px-6 py-3 hover:bg-muted/40">
                  <div>
                    <p className="font-medium text-sm">{a.examTitle || `Exam #${a.examId}`}</p>
                    <p className="text-xs text-muted-foreground">
                      Student: {a.studentName || `#${a.studentId}`}
                      {a.score != null && ` · Score: ${a.score}`}
                    </p>
                    {a.submittedAt && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Clock className="h-3 w-3" />{new Date(a.submittedAt).toLocaleString("en-IN")}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={statusColor[a.status] || "secondary"}>{a.status}</Badge>
                    {(isAdmin || isStaff) && a.status === "submitted" && (
                      <Link href={`/grading?attemptId=${a.id}`}>
                        <Button size="sm" variant="outline" className="text-xs">Grade</Button>
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
