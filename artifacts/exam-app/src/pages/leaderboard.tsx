import { useGetLeaderboard, useListExams } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trophy, Star } from "lucide-react";
import { useState } from "react";

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <div className="h-10 w-10 rounded-full bg-yellow-400 flex items-center justify-center text-xl shadow-md">🥇</div>;
  if (rank === 2) return <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center text-xl shadow-md">🥈</div>;
  if (rank === 3) return <div className="h-10 w-10 rounded-full bg-amber-600 flex items-center justify-center text-xl shadow-md">🥉</div>;
  return <div className="h-10 w-10 rounded-full bg-muted border flex items-center justify-center text-sm font-bold text-muted-foreground">#{rank}</div>;
}

export default function Leaderboard() {
  const [examFilter, setExamFilter] = useState("all");
  const { data, isLoading } = useGetLeaderboard({ examId: examFilter === "all" ? undefined : Number(examFilter) });
  const { data: examsData } = useListExams();

  const entries = (data as any)?.leaderboard ?? [];
  const topEntry = entries[0];

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Trophy className="h-6 w-6 text-yellow-500" />
            Leaderboard / தரவரிசை
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">Top performers</p>
        </div>
        <Select value={examFilter} onValueChange={setExamFilter}>
          <SelectTrigger className="w-56"><SelectValue placeholder="All exams" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All exams</SelectItem>
            {(examsData as any)?.exams?.map((e: any) => (
              <SelectItem key={e.id} value={e.id.toString()}>{e.title}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {topEntry && (
        <Card className="shadow-sm border-yellow-200 bg-gradient-to-br from-yellow-50 to-amber-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-yellow-400 flex items-center justify-center text-3xl shadow-lg">🏆</div>
                <div>
                  <p className="text-xs font-medium text-yellow-600 uppercase tracking-wide">First Rank Holder / முதல் இடம்</p>
                  <h2 className="text-2xl font-bold mt-0.5">{topEntry.studentName}</h2>
                  {topEntry.studentNameTamil && (
                    <p className="text-lg text-muted-foreground font-['Noto_Sans_Tamil']">{topEntry.studentNameTamil}</p>
                  )}
                  {topEntry.examTitle && <p className="text-sm text-muted-foreground mt-1">{topEntry.examTitle}</p>}
                </div>
              </div>
              <div className="text-right">
                <p className="text-4xl font-bold text-yellow-600">{topEntry.totalScore}</p>
                <p className="text-sm text-muted-foreground">marks</p>
                <p className="text-sm font-medium text-yellow-700 mt-0.5">{Number(topEntry.averagePercentage).toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="shadow-sm">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading...</div>
          ) : !entries.length ? (
            <div className="p-12 text-center text-muted-foreground">
              <Trophy className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>No results yet. Complete exams to see rankings.</p>
            </div>
          ) : (
            <div className="divide-y">
              {entries.map((entry: any, i: number) => (
                <div key={entry.studentId} className={`flex items-center gap-4 px-6 py-3 hover:bg-muted/40 ${i === 0 ? "bg-yellow-50/50" : ""}`}>
                  <RankBadge rank={entry.rank} />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold">{entry.studentName}</p>
                    {entry.studentNameTamil && (
                      <p className="text-sm text-muted-foreground font-['Noto_Sans_Tamil']">{entry.studentNameTamil}</p>
                    )}
                    {entry.examTitle && <p className="text-xs text-muted-foreground">{entry.examTitle}</p>}
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg">{entry.totalScore}</p>
                    <p className="text-xs text-muted-foreground">{Number(entry.averagePercentage).toFixed(1)}%</p>
                  </div>
                  <div className="hidden sm:flex items-center gap-1">
                    <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                    <span className="text-sm font-medium">{entry.examCount} exam{entry.examCount > 1 ? "s" : ""}</span>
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
