import { useAuth } from "@/lib/auth";
import { useGetDashboardStats, useListExams, useListNotifications } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, FileText, ClipboardList, Bell, TrendingUp, GraduationCap, CheckCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

function StatCard({ title, value, icon: Icon, color, loading }: { title: string; value?: number | null; icon: any; color: string; loading: boolean }) {
  return (
    <Card className="shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
            {loading ? <Skeleton className="h-8 w-16" /> : <h3 className="text-3xl font-bold">{value ?? 0}</h3>}
          </div>
          <div className={`h-12 w-12 rounded-xl ${color} flex items-center justify-center`}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function statusColor(status: string) {
  const map: Record<string, string> = { draft: "secondary", published: "default", completed: "outline", results_published: "default" };
  return (map[status] || "secondary") as any;
}

export default function Dashboard() {
  const { user, isAdmin, isStaff, isStudent } = useAuth();
  const { data: stats, isLoading } = useGetDashboardStats();
  const { data: examsData } = useListExams({ status: "published" });
  const { data: notifsData } = useListNotifications();

  const upcomingExams = (examsData as any)?.exams?.filter((e: any) => e.status === "published") ?? [];
  const unreadCount = (notifsData as any)?.notifications?.filter((n: any) => !n.isRead).length ?? 0;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Welcome back, {user?.name}</h1>
          {user?.nameTamil && (
            <p className="text-muted-foreground font-['Noto_Sans_Tamil'] mt-0.5">வரவேற்கிறோம், {user.nameTamil}</p>
          )}
        </div>
        {unreadCount > 0 && (
          <Link href="/notifications">
            <Button variant="outline" size="sm" className="gap-2">
              <Bell className="h-4 w-4" />
              {unreadCount} new
            </Button>
          </Link>
        )}
      </div>

      {isAdmin && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Students" value={(stats as any)?.totalStudents} icon={Users} color="bg-blue-100 text-blue-600" loading={isLoading} />
          <StatCard title="Total Staff" value={(stats as any)?.totalStaff} icon={GraduationCap} color="bg-purple-100 text-purple-600" loading={isLoading} />
          <StatCard title="Total Exams" value={(stats as any)?.totalExams} icon={FileText} color="bg-green-100 text-green-600" loading={isLoading} />
          <StatCard title="Question Bank" value={(stats as any)?.totalQuestions} icon={ClipboardList} color="bg-amber-100 text-amber-600" loading={isLoading} />
        </div>
      )}

      {isStaff && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard title="Total Exams" value={(examsData as any)?.total} icon={FileText} color="bg-green-100 text-green-600" loading={false} />
          <StatCard title="Published" value={upcomingExams.length} icon={CheckCircle} color="bg-blue-100 text-blue-600" loading={false} />
          <StatCard title="Notifications" value={unreadCount} icon={Bell} color="bg-amber-100 text-amber-600" loading={false} />
        </div>
      )}

      {isStudent && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard title="Upcoming Exams" value={upcomingExams.length} icon={FileText} color="bg-blue-100 text-blue-600" loading={false} />
          <StatCard title="Notifications" value={unreadCount} icon={Bell} color="bg-amber-100 text-amber-600" loading={false} />
          <StatCard title="Results" value={undefined} icon={TrendingUp} color="bg-green-100 text-green-600" loading={false} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between">
              <span>Available Exams / கிடைக்கும் தேர்வுகள்</span>
              <Link href="/exams">
                <Button variant="ghost" size="sm" className="text-xs">View all</Button>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {upcomingExams.length === 0 ? (
              <div className="px-6 py-8 text-center text-muted-foreground text-sm">No published exams.</div>
            ) : (
              <div className="divide-y">
                {upcomingExams.slice(0, 5).map((exam: any) => (
                  <Link key={exam.id} href={`/exams/${exam.id}`}>
                    <div className="px-6 py-3 hover:bg-muted/50 cursor-pointer flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">{exam.title}</p>
                        {exam.titleTamil && <p className="text-xs text-muted-foreground font-['Noto_Sans_Tamil']">{exam.titleTamil}</p>}
                      </div>
                      <Badge variant={statusColor(exam.status)} className="text-xs">{exam.status}</Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between">
              <span>Recent Notifications</span>
              <Link href="/notifications">
                <Button variant="ghost" size="sm" className="text-xs">View all</Button>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {!(notifsData as any)?.notifications?.length ? (
              <div className="px-6 py-8 text-center text-muted-foreground text-sm">No notifications.</div>
            ) : (
              <div className="divide-y">
                {((notifsData as any)?.notifications ?? []).slice(0, 5).map((n: any) => (
                  <div key={n.id} className={`px-6 py-3 flex items-start gap-3 ${!n.isRead ? "bg-primary/5" : ""}`}>
                    <Bell className={`h-4 w-4 mt-0.5 shrink-0 ${!n.isRead ? "text-primary" : "text-muted-foreground"}`} />
                    <div>
                      <p className="text-sm font-medium">{n.title}</p>
                      <p className="text-xs text-muted-foreground line-clamp-1">{n.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
