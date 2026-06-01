import { useState } from "react";
import { useListQuestions, useCreateQuestion, useUpdateQuestion, useDeleteQuestion, useListSubjects } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, Pencil, Trash2, ClipboardList } from "lucide-react";
import { useAuth } from "@/lib/auth";

type OptionItem = { id: string; text: string };
type QForm = { text: string; textTamil: string; type: string; difficulty: string; marks: string; subjectId: string; explanation: string; correctAnswer: string; options: OptionItem[] };
const empty: QForm = { text: "", textTamil: "", type: "mcq", difficulty: "medium", marks: "2", subjectId: "", explanation: "", correctAnswer: "", options: [{ id: "a", text: "" }, { id: "b", text: "" }, { id: "c", text: "" }, { id: "d", text: "" }] };

const typeColors: Record<string, any> = { mcq: "default", true_false: "secondary", short_answer: "outline", essay: "outline" };
const diffColors: Record<string, string> = { easy: "text-green-600", medium: "text-amber-600", hard: "text-red-600" };

export default function Questions() {
  const { isAdmin, isStaff } = useAuth();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<QForm>(empty);

  const { data, isLoading, refetch } = useListQuestions({ search: search || undefined, type: typeFilter === "all" ? undefined : typeFilter as any, limit: 50 });
  const { data: subjectsData } = useListSubjects();
  const createMut = useCreateQuestion();
  const updateMut = useUpdateQuestion();
  const deleteMut = useDeleteQuestion();

  const handleOpen = (q?: any) => {
    if (q) {
      setEditId(q.id);
      const opts = Array.isArray(q.options) ? q.options : [{ id: "a", text: "" }, { id: "b", text: "" }, { id: "c", text: "" }, { id: "d", text: "" }];
      setForm({ text: q.text, textTamil: q.textTamil || "", type: q.type, difficulty: q.difficulty, marks: q.marks?.toString() ?? "2", subjectId: q.subjectId?.toString() ?? "", explanation: q.explanation || "", correctAnswer: q.correctAnswer || "", options: opts });
    } else { setEditId(null); setForm(empty); }
    setOpen(true);
  };

  const handleSave = () => {
    const payload: any = {
      text: form.text, textTamil: form.textTamil || undefined, type: form.type as any,
      difficulty: form.difficulty as any, marks: Number(form.marks),
      subjectId: form.subjectId ? Number(form.subjectId) : undefined,
      explanation: form.explanation || undefined, correctAnswer: form.correctAnswer || undefined,
      options: (form.type === "mcq") ? form.options.filter(o => o.text) : undefined,
    };
    const p = editId ? updateMut.mutateAsync({ id: editId, data: payload }) : createMut.mutateAsync({ data: payload });
    p.then(() => { toast({ title: editId ? "Question updated" : "Question created" }); setOpen(false); refetch(); })
      .catch((e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }));
  };

  const handleDelete = (id: number) => {
    if (!confirm("Delete this question?")) return;
    deleteMut.mutateAsync({ id }).then(() => { toast({ title: "Deleted" }); refetch(); })
      .catch((e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }));
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Question Bank / வினா வங்கி</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{(data as any)?.total ?? 0} questions</p>
        </div>
        {(isAdmin || isStaff) && (
          <Button onClick={() => handleOpen()} className="gap-2"><Plus className="h-4 w-4" /> Add Question</Button>
        )}
      </div>

      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search questions..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="mcq">MCQ</SelectItem>
                <SelectItem value="true_false">True/False</SelectItem>
                <SelectItem value="short_answer">Short Answer</SelectItem>
                <SelectItem value="essay">Essay</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading...</div>
          ) : !(data as any)?.questions?.length ? (
            <div className="p-12 text-center text-muted-foreground"><ClipboardList className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>No questions found.</p></div>
          ) : (
            <div className="divide-y">
              {(data as any).questions.map((q: any) => (
                <div key={q.id} className="flex items-start gap-3 px-6 py-4 hover:bg-muted/40">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{q.text}</p>
                    {q.textTamil && <p className="text-xs text-muted-foreground font-['Noto_Sans_Tamil'] mt-0.5">{q.textTamil}</p>}
                    {Array.isArray(q.options) && q.options.length > 0 && (
                      <div className="grid grid-cols-2 gap-1 mt-2">
                        {q.options.map((opt: any) => (
                          <span key={opt.id} className={`text-xs px-2 py-0.5 rounded border ${q.correctAnswer === opt.id ? "border-green-400 bg-green-50 text-green-700 font-medium" : "border-border text-muted-foreground"}`}>
                            {opt.id.toUpperCase()}. {opt.text}
                          </span>
                        ))}
                      </div>
                    )}
                    {q.correctAnswer && q.type !== "mcq" && <p className="text-xs text-green-700 mt-1.5">✓ Answer: {q.correctAnswer}</p>}
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant={typeColors[q.type] || "secondary"} className="text-xs">{q.type}</Badge>
                      <span className={`text-xs font-medium ${diffColors[q.difficulty]}`}>{q.difficulty}</span>
                      <span className="text-xs text-muted-foreground">{q.marks} marks</span>
                      {q.subjectName && <span className="text-xs text-muted-foreground">· {q.subjectName}</span>}
                    </div>
                  </div>
                  {(isAdmin || isStaff) && (
                    <div className="flex gap-1 shrink-0">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleOpen(q)}><Pencil className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(q.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editId ? "Edit Question" : "Add Question"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Question Text *</Label>
              <Textarea value={form.text} onChange={e => setForm(f => ({ ...f, text: e.target.value }))} rows={2} />
            </div>
            <div className="space-y-1.5">
              <Label>Question in Tamil</Label>
              <Textarea className="font-['Noto_Sans_Tamil']" value={form.textTamil} onChange={e => setForm(f => ({ ...f, textTamil: e.target.value }))} rows={2} placeholder="தமிழில் வினா" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select value={form.type} onValueChange={v => setForm(f => ({ ...f, type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mcq">MCQ</SelectItem>
                    <SelectItem value="true_false">True/False</SelectItem>
                    <SelectItem value="short_answer">Short Answer</SelectItem>
                    <SelectItem value="essay">Essay</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Difficulty</Label>
                <Select value={form.difficulty} onValueChange={v => setForm(f => ({ ...f, difficulty: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Marks</Label>
                <Input type="number" value={form.marks} onChange={e => setForm(f => ({ ...f, marks: e.target.value }))} min="1" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Subject</Label>
              <Select value={form.subjectId} onValueChange={v => setForm(f => ({ ...f, subjectId: v }))}>
                <SelectTrigger><SelectValue placeholder="Select subject" /></SelectTrigger>
                <SelectContent>{(subjectsData as any)?.subjects?.map((s: any) => <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            {form.type === "mcq" && (
              <div className="space-y-2">
                <Label>Options (select correct answer)</Label>
                {form.options.map((opt, i) => (
                  <div key={opt.id} className="flex items-center gap-2">
                    <input type="radio" name="correct" checked={form.correctAnswer === opt.id} onChange={() => setForm(f => ({ ...f, correctAnswer: opt.id }))} />
                    <span className="text-sm font-medium w-4">{opt.id.toUpperCase()}.</span>
                    <Input value={opt.text} placeholder={`Option ${opt.id.toUpperCase()}`} onChange={e => setForm(f => ({ ...f, options: f.options.map((o, j) => j === i ? { ...o, text: e.target.value } : o) }))} />
                  </div>
                ))}
              </div>
            )}
            {form.type === "true_false" && (
              <div className="space-y-1.5">
                <Label>Correct Answer</Label>
                <Select value={form.correctAnswer} onValueChange={v => setForm(f => ({ ...f, correctAnswer: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent><SelectItem value="true">True</SelectItem><SelectItem value="false">False</SelectItem></SelectContent>
                </Select>
              </div>
            )}
            {form.type === "short_answer" && (
              <div className="space-y-1.5">
                <Label>Expected Answer</Label>
                <Input value={form.correctAnswer} onChange={e => setForm(f => ({ ...f, correctAnswer: e.target.value }))} />
              </div>
            )}
            <div className="space-y-1.5">
              <Label>Explanation</Label>
              <Textarea value={form.explanation} onChange={e => setForm(f => ({ ...f, explanation: e.target.value }))} rows={2} />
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
