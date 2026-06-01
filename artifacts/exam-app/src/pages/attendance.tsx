import { useState } from "react";
import { useListAttendance, useMarkAttendance, useListUsers, useListExams } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { CalendarCheck, Plus, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { useAuth } from "@/lib/auth";

const statusIcon: Record<string, any> = {
  present: <CheckCircle className="h-4 w-4 text-green-500" />,
  absent: <XCircle className="h-4 w-4 text-red-500" />,
  late: <AlertCircle className="h-4 w-4 text-amber-500" />,
  excused: <AlertCircle className="h-4 w-4 text-blue-500" />,
};
const statusColor: Record<string, any> = { present: "default", absent: "destructive", late: "secondary", excused: "outline" };

type AttForm = { studentId: string; examId: string; status: string };
const empty: AttForm = { studentId: "", examId: "", status: "present" };

export default function Attendance() {
  const { isAdmin, isStaff } = useAuth();
  const { toast } = useToast();
  const [examFilter, setExamFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<AttForm>(empty);

  const { data, isLoading, refetch } = useListAttendance({ examId: examFilter === "all" ? undefined : Number(examFilter) });
  const { data: usersData } = useListUsers({ role: "student" });
  const { data: examsData } = useListExams();
  const markMut = useMarkAttendance();

  const handleSave = () => {
    markMut.mutateAsync({ data: { examId: Number(form.examId), records: [{ studentId: Number(form.studentId), status: form.status }] } })
      .then(() => { toast({ title: "Attendance marked" }); setOpen(false); setForm(empty); refetch(); })
      .catch((e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }));
  };

  const records = (data as any)?.attendance ?? [];

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Attendance / வருகைப்பதிவு</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Track student exam attendance</p>
        </div>
        {(isAdmin || isStaff) && (
          <Button onClick={() => setOpen(true)} className="gap-2"><Plus className="h-4 w-4" /> Mark Attendance</Button>
        )}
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
          ) : !records.length ? (
            <div className="p-12 text-center text-muted-foreground">
              <CalendarCheck className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>No attendance records found.</p>
            </div>
          ) : (
            <div className="divide-y">
              {records.map((a: any) => (
                <div key={a.id} className="flex items-center justify-between px-6 py-3 hover:bg-muted/40">
                  <div className="flex items-center gap-3">
                    {statusIcon[a.status] || <CheckCircle className="h-4 w-4 text-muted-foreground" />}
                    <div>
                      <p className="font-medium text-sm">{a.studentName || `Student #${a.studentId}`}</p>
                      {a.examTitle && <p className="text-xs text-muted-foreground">{a.examTitle}</p>}
                      {a.notes && <p className="text-xs text-muted-foreground italic">{a.notes}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-xs text-muted-foreground">{new Date(a.date).toLocaleDateString("en-IN")}</p>
                    <Badge variant={statusColor[a.status]}>{a.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Mark Attendance / வருகை பதிவு</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Student</Label>
              <Select value={form.studentId} onValueChange={v => setForm(f => ({ ...f, studentId: v }))}>
                <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                <SelectContent>{(usersData as any)?.users?.map((u: any) => <SelectItem key={u.id} value={u.id.toString()}>{u.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Exam</Label>
              <Select value={form.examId} onValueChange={v => setForm(f => ({ ...f, examId: v }))}>
                <SelectTrigger><SelectValue placeholder="Select exam" /></SelectTrigger>
                <SelectContent>{(examsData as any)?.exams?.map((e: any) => <SelectItem key={e.id} value={e.id.toString()}>{e.title}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="present">Present</SelectItem>
                  <SelectItem value="absent">Absent</SelectItem>
                  <SelectItem value="late">Late</SelectItem>
                  <SelectItem value="excused">Excused</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.studentId || !form.examId || markMut.isPending}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
