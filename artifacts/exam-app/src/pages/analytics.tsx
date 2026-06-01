import { useGetExamAnalytics, useListExams } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart3, TrendingUp, Users, Award, CheckCircle } from "lucide-react";
import { useState } from "react";

function StatBlock({ label, value, sub, icon: Icon, color }: { label: string; value: string | number; sub?: string; icon: any; color: string }) {
  return (
    <Card className="shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold mt-0.5">{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
          </div>
          <div className={`h-11 w-11 rounded-xl ${color} flex items-center justify-center`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function BarRow({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="flex items-center gap-3">
      <p className="text-sm w-28 truncate text-right">{label}</p>
      <div className="flex-1 bg-muted rounded-full h-2.5">
        <div className={`h-2.5 rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <p className="text-sm font-medium w-10 text-right">{value}</p>
    </div>
  );
}

export default function Analytics() {
  const [examFilter, setExamFilter] = useState("all");
  const selectedExamId = examFilter === "all" ? 0 : Number(examFilter);
  const { data, isLoading } = useGetExamAnalytics(selectedExamId);
  const { data: examsData } = useListExams();

  const stats = (data as any) || {};
  const gradeDistribution: Record<string, number> = stats.gradeDistribution || {};
  const maxGradeCount = Math.max(...Object.values(gradeDistribution).map(Number), 1);
  const topPerformers = stats.topPerformers || [];
  const subjectPerformance = stats.subjectPerformance || [];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><BarChart3 className="h-6 w-6" /> Analytics / பகுப்பாய்வு</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Performance insights</p>
        </div>
        <Select value={examFilter} onValueChange={setExamFilter}>
          <SelectTrigger className="w-56"><SelectValue placeholder="Select exam" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Select an exam</SelectItem>
            {(examsData as any)?.exams?.map((e: any) => (
              <SelectItem key={e.id} value={e.id.toString()}>{e.title}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {examFilter === "all" ? (
        <Card className="shadow-sm">
          <CardContent className="p-12 text-center text-muted-foreground">
            <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>Select an exam above to view analytics.</p>
          </CardContent>
        </Card>
      ) : isLoading ? (
        <div className="p-8 text-center text-muted-foreground">Loading analytics...</div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatBlock label="Students" value={stats.totalStudents ?? 0} icon={Users} color="bg-blue-100 text-blue-600" />
            <StatBlock label="Avg Score" value={stats.averageScore != null ? `${Number(stats.averageScore).toFixed(1)}%` : "—"} icon={TrendingUp} color="bg-green-100 text-green-600" />
            <StatBlock label="Pass Rate" value={stats.passRate != null ? `${Number(stats.passRate).toFixed(0)}%` : "—"} icon={CheckCircle} color="bg-emerald-100 text-emerald-600" />
            <StatBlock label="Highest" value={stats.highestScore ?? "—"} icon={Award} color="bg-purple-100 text-purple-600" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="shadow-sm">
              <CardHeader className="pb-3"><CardTitle className="text-base">Grade Distribution / தர விநியோகம்</CardTitle></CardHeader>
              <CardContent>
                {Object.keys(gradeDistribution).length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">No data available</p>
                ) : (
                  <div className="space-y-3">
                    {["A+", "A", "B", "C", "D", "F"].map(grade => {
                      const count = gradeDistribution[grade] ?? 0;
                      const colors: Record<string, string> = { "A+": "bg-green-500", A: "bg-green-400", B: "bg-blue-400", C: "bg-yellow-400", D: "bg-orange-400", F: "bg-red-400" };
                      return <BarRow key={grade} label={grade} value={count} max={maxGradeCount} color={colors[grade] || "bg-gray-400"} />;
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="pb-3"><CardTitle className="text-base">Top Performers / சிறந்த மாணவர்கள்</CardTitle></CardHeader>
              <CardContent className="p-0">
                {topPerformers.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4 px-6">No data available</p>
                ) : (
                  <div className="divide-y">
                    {topPerformers.slice(0, 5).map((p: any, i: number) => (
                      <div key={p.studentId} className="flex items-center justify-between px-6 py-3">
                        <div className="flex items-center gap-3">
                          <span className="text-xl w-8">{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}</span>
                          <div>
                            <p className="font-medium text-sm">{p.studentName}</p>
                            {p.studentNameTamil && <p className="text-xs text-muted-foreground font-['Noto_Sans_Tamil']">{p.studentNameTamil}</p>}
                          </div>
                        </div>
                        <p className="font-bold">{p.score}/{p.totalMarks}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
