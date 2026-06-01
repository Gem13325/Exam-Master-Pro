import { useListAssignments, useCreateAssignment, useDeleteAssignment, useListExams, useListUsers } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, CheckSquare } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useState } from "react";

export default function Assignments() {
  const { isAdmin, isStaff } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [examId, setExamId] = useState("");
  const [studentId, setStudentId] = useState("");

  const { data, isLoading, refetch } = useListAssignments();
  const { data: examsData } = useListExams();
  const { data: usersData } = useListUsers({ role: "student" });
  const createMut = useCreateAssignment();
  const deleteMut = useDeleteAssignment();

  const handleSave = () => {
    createMut.mutateAsync({ data: { examId: Number(examId), studentIds: [Number(studentId)] } })
      .then(() => { toast({ title: "Assignment created" }); setOpen(false); setExamId(""); setStudentId(""); refetch(); })
      .catch((e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }));
  };

  const handleDelete = (id: number) => {
    if (!confirm("Remove this assignment?")) return;
    deleteMut.mutateAsync({ id }).then(() => { toast({ title: "Assignment removed" }); refetch(); })
      .catch((e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }));
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Assignments / ஒதுக்கீடுகள்</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Assign exams to students</p>
        </div>
        {(isAdmin || isStaff) && (
          <Button onClick={() => setOpen(true)} className="gap-2"><Plus className="h-4 w-4" /> Assign Exam</Button>
        )}
      </div>

      <Card className="shadow-sm">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading...</div>
          ) : !(data as any)?.assignments?.length ? (
            <div className="p-12 text-center text-muted-foreground">
              <CheckSquare className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>No assignments yet.</p>
            </div>
          ) : (
            <div className="divide-y">
              {(data as any).assignments.map((a: any) => (
                <div key={a.id} className="flex items-center justify-between px-6 py-3 hover:bg-muted/40">
                  <div>
                    <p className="font-medium text-sm">{a.examTitle || `Exam #${a.examId}`}</p>
                    {a.examTitleTamil && <p className="text-xs text-muted-foreground font-['Noto_Sans_Tamil']">{a.examTitleTamil}</p>}
                    <p className="text-xs text-muted-foreground mt-0.5">Student: {a.studentName || `#${a.studentId}`}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={a.attemptStatus === "submitted" ? "default" : "secondary"} className="text-xs">
                      {a.attemptStatus || "pending"}
                    </Badge>
                    <p className="text-xs text-muted-foreground">{new Date(a.createdAt).toLocaleDateString("en-IN")}</p>
                    {(isAdmin || isStaff) && (
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(a.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Assign Exam to Student</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Exam</Label>
              <Select value={examId} onValueChange={setExamId}>
                <SelectTrigger><SelectValue placeholder="Select exam" /></SelectTrigger>
                <SelectContent>{(examsData as any)?.exams?.map((e: any) => <SelectItem key={e.id} value={e.id.toString()}>{e.title}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Student</Label>
              <Select value={studentId} onValueChange={setStudentId}>
                <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                <SelectContent>{(usersData as any)?.users?.map((u: any) => <SelectItem key={u.id} value={u.id.toString()}>{u.name} {u.rollNumber ? `(${u.rollNumber})` : ""}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!examId || !studentId || createMut.isPending}>Assign</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
