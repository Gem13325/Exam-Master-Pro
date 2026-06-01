import { useState } from "react";
import { useListSubjects, useCreateSubject, useUpdateSubject, useDeleteSubject, useListClasses } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Library } from "lucide-react";
import { useAuth } from "@/lib/auth";

type SubjectForm = { name: string; nameTamil: string; code: string; classId: string };
const empty: SubjectForm = { name: "", nameTamil: "", code: "", classId: "" };

export default function Subjects() {
  const { isAdmin, isStaff } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<SubjectForm>(empty);

  const { data, isLoading, refetch } = useListSubjects();
  const { data: classesData } = useListClasses();
  const createMut = useCreateSubject();
  const updateMut = useUpdateSubject();
  const deleteMut = useDeleteSubject();

  const handleOpen = (sub?: any) => {
    if (sub) { setEditId(sub.id); setForm({ name: sub.name, nameTamil: sub.nameTamil || "", code: sub.code || "", classId: sub.classId?.toString() ?? "" }); }
    else { setEditId(null); setForm(empty); }
    setOpen(true);
  };

  const handleSave = () => {
    const payload: any = { name: form.name, nameTamil: form.nameTamil || undefined, code: form.code || undefined, classId: form.classId ? Number(form.classId) : undefined };
    const p = editId ? updateMut.mutateAsync({ id: editId, data: payload }) : createMut.mutateAsync({ data: payload });
    p.then(() => { toast({ title: editId ? "Subject updated" : "Subject created" }); setOpen(false); refetch(); })
      .catch((e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }));
  };

  const handleDelete = (id: number) => {
    if (!confirm("Delete this subject?")) return;
    deleteMut.mutateAsync({ id }).then(() => { toast({ title: "Deleted" }); refetch(); })
      .catch((e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }));
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Subjects / பாடங்கள்</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Manage school subjects</p>
        </div>
        {(isAdmin || isStaff) && (
          <Button onClick={() => handleOpen()} className="gap-2"><Plus className="h-4 w-4" /> Add Subject</Button>
        )}
      </div>

      {isLoading ? (
        <div className="text-center p-8 text-muted-foreground">Loading...</div>
      ) : !(data as any)?.subjects?.length ? (
        <div className="text-center p-12 text-muted-foreground"><Library className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>No subjects yet.</p></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(data as any).subjects.map((s: any) => (
            <Card key={s.id} className="shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-accent/20 flex items-center justify-center text-accent-foreground font-bold text-sm">
                      {s.code?.slice(0, 3) || s.name?.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-semibold">{s.name}</h3>
                      {s.nameTamil && <p className="text-sm text-muted-foreground font-['Noto_Sans_Tamil']">{s.nameTamil}</p>}
                      {s.code && <p className="text-xs text-muted-foreground font-mono mt-0.5">{s.code}</p>}
                    </div>
                  </div>
                  {(isAdmin || isStaff) && (
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleOpen(s)}><Pencil className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(s.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  )}
                </div>
                {s.className && <p className="text-xs text-muted-foreground mt-3">Class: {s.className}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editId ? "Edit Subject" : "Add Subject"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Subject Name *</Label>
              <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Mathematics" />
            </div>
            <div className="space-y-1.5">
              <Label>Name in Tamil</Label>
              <Input className="font-['Noto_Sans_Tamil']" value={form.nameTamil} onChange={e => setForm(f => ({ ...f, nameTamil: e.target.value }))} placeholder="கணிதம்" />
            </div>
            <div className="space-y-1.5">
              <Label>Subject Code</Label>
              <Input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))} placeholder="MATH101" />
            </div>
            <div className="space-y-1.5">
              <Label>Class</Label>
              <Select value={form.classId} onValueChange={v => setForm(f => ({ ...f, classId: v }))}>
                <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                <SelectContent>{(classesData as any)?.classes?.map((c: any) => <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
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
