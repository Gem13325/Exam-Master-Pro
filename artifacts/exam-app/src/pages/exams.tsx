import { useState } from "react";
import { useListExams, useCreateExam, useUpdateExam, useDeleteExam, useListSubjects, useListClasses } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, Pencil, Trash2, FileText, Clock, Eye } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Link } from "wouter";

type ExamForm = { title: string; titleTamil: string; description: string; subjectId: string; classId: string; totalMarks: string; passingMarks: string; durationMinutes: string; status: string; scheduledAt: string; endsAt: string };
const empty: ExamForm = { title: "", titleTamil: "", description: "", subjectId: "", classId: "", totalMarks: "100", passingMarks: "35", durationMinutes: "60", status: "draft", scheduledAt: "", endsAt: "" };
const statusColors: Record<string, any> = { draft: "secondary", published: "default", completed: "outline", results_published: "default" };
const statusLabels: Record<string, string> = { draft: "Draft", published: "Published", completed: "Completed", results_published: "Results Out" };

export default function Exams() {
  const { isAdmin, isStaff } = useAuth();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<ExamForm>(empty);

  const { data, isLoading, refetch } = useListExams({ search: search || undefined, status: statusFilter === "all" ? undefined : statusFilter as any });
  const { data: subjectsData } = useListSubjects();
  const { data: classesData } = useListClasses();
  const createMut = useCreateExam();
  const updateMut = useUpdateExam();
  const deleteMut = useDeleteExam();

  const handleOpen = (exam?: any) => {
    if (exam) {
      setEditId(exam.id);
      setForm({
        title: exam.title, titleTamil: exam.titleTamil || "", description: exam.description || "",
        subjectId: exam.subjectId?.toString() ?? "", classId: exam.classId?.toString() ?? "",
        totalMarks: exam.totalMarks?.toString() ?? "100", passingMarks: exam.passingMarks?.toString() ?? "35",
        durationMinutes: exam.durationMinutes?.toString() ?? "60", status: exam.status ?? "draft",
        scheduledAt: exam.scheduledAt ? exam.scheduledAt.slice(0, 16) : "", endsAt: exam.endsAt ? exam.endsAt.slice(0, 16) : "",
      });
    } else { setEditId(null); setForm(empty); }
    setOpen(true);
  };

  const handleSave = () => {
    const payload: any = {
      title: form.title, titleTamil: form.titleTamil || undefined, description: form.description || undefined,
      subjectId: form.subjectId ? Number(form.subjectId) : undefined, classId: form.classId ? Number(form.classId) : undefined,
      totalMarks: Number(form.totalMarks), passingMarks: Number(form.passingMarks), durationMinutes: Number(form.durationMinutes),
      status: form.status as any,
      scheduledAt: form.scheduledAt ? new Date(form.scheduledAt).toISOString() : undefined,
      endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : undefined,
    };
    const p = editId ? updateMut.mutateAsync({ id: editId, data: payload }) : createMut.mutateAsync({ data: payload });
    p.then(() => { toast({ title: editId ? "Exam updated" : "Exam created" }); setOpen(false); refetch(); })
      .catch((e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }));
  };

  const handleDelete = (id: number) => {
    if (!confirm("Delete this exam?")) return;
    deleteMut.mutateAsync({ id }).then(() => { toast({ title: "Exam deleted" }); refetch(); })
      .catch((e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }));
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Exams / தேர்வுகள்</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Manage and schedule examinations</p>
        </div>
        {(isAdmin || isStaff) && (
          <Button onClick={() => handleOpen()} className="gap-2"><Plus className="h-4 w-4" /> Create Exam</Button>
        )}
      </div>

      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search exams..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All status</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="results_published">Results Published</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading...</div>
          ) : !(data as any)?.exams?.length ? (
            <div className="p-12 text-center text-muted-foreground"><FileText className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>No exams found.</p></div>
          ) : (
            <div className="divide-y">
              {(data as any).exams.map((exam: any) => (
                <div key={exam.id} className="flex items-center justify-between px-6 py-4 hover:bg-muted/40">
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium">{exam.title}</p>
                      {exam.titleTamil && <p className="text-sm text-muted-foreground font-['Noto_Sans_Tamil']">{exam.titleTamil}</p>}
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
                        {exam.subjectName && <span>{exam.subjectName}</span>}
                        {exam.className && <span>· {exam.className}</span>}
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{exam.durationMinutes} min</span>
                        <span>{exam.totalMarks} marks</span>
                        {exam.scheduledAt && <span>· {new Date(exam.scheduledAt).toLocaleDateString("en-IN")}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-4">
                    <Badge variant={statusColors[exam.status]}>{statusLabels[exam.status] || exam.status}</Badge>
                    <Link href={`/exams/${exam.id}`}>
                      <Button variant="ghost" size="icon" className="h-8 w-8"><Eye className="h-3.5 w-3.5" /></Button>
                    </Link>
                    {(isAdmin || isStaff) && (
                      <>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpen(exam)}><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(exam.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editId ? "Edit Exam" : "Create Exam"}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <Label>Title *</Label>
              <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Exam title" />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Title in Tamil</Label>
              <Input className="font-['Noto_Sans_Tamil']" value={form.titleTamil} onChange={e => setForm(f => ({ ...f, titleTamil: e.target.value }))} placeholder="தேர்வு தலைப்பு" />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} />
            </div>
            <div className="space-y-1.5">
              <Label>Subject</Label>
              <Select value={form.subjectId} onValueChange={v => setForm(f => ({ ...f, subjectId: v }))}>
                <SelectTrigger><SelectValue placeholder="Select subject" /></SelectTrigger>
                <SelectContent>{(subjectsData as any)?.subjects?.map((s: any) => <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Class</Label>
              <Select value={form.classId} onValueChange={v => setForm(f => ({ ...f, classId: v }))}>
                <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                <SelectContent>{(classesData as any)?.classes?.map((c: any) => <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Total Marks</Label>
              <Input type="number" value={form.totalMarks} onChange={e => setForm(f => ({ ...f, totalMarks: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Passing Marks</Label>
              <Input type="number" value={form.passingMarks} onChange={e => setForm(f => ({ ...f, passingMarks: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Duration (minutes)</Label>
              <Input type="number" value={form.durationMinutes} onChange={e => setForm(f => ({ ...f, durationMinutes: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="results_published">Results Published</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Scheduled At</Label>
              <Input type="datetime-local" value={form.scheduledAt} onChange={e => setForm(f => ({ ...f, scheduledAt: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Ends At</Label>
              <Input type="datetime-local" value={form.endsAt} onChange={e => setForm(f => ({ ...f, endsAt: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={createMut.isPending || updateMut.isPending}>{editId ? "Update" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
