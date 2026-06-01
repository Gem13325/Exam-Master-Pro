import { useState } from "react";
import { useListClasses, useCreateClass, useUpdateClass, useDeleteClass } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, BookOpen } from "lucide-react";
import { useAuth } from "@/lib/auth";

type ClassForm = { name: string; nameTamil: string; description: string };
const empty: ClassForm = { name: "", nameTamil: "", description: "" };

export default function Classes() {
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<ClassForm>(empty);

  const { data, isLoading, refetch } = useListClasses();
  const createMut = useCreateClass();
  const updateMut = useUpdateClass();
  const deleteMut = useDeleteClass();

  const handleOpen = (cls?: any) => {
    if (cls) { setEditId(cls.id); setForm({ name: cls.name, nameTamil: cls.nameTamil || "", description: cls.description || "" }); }
    else { setEditId(null); setForm(empty); }
    setOpen(true);
  };

  const handleSave = () => {
    const payload = { name: form.name, nameTamil: form.nameTamil || undefined, description: form.description || undefined };
    const p = editId ? updateMut.mutateAsync({ id: editId, data: payload }) : createMut.mutateAsync({ data: payload });
    p.then(() => { toast({ title: editId ? "Class updated" : "Class created" }); setOpen(false); refetch(); })
      .catch((e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }));
  };

  const handleDelete = (id: number) => {
    if (!confirm("Delete this class?")) return;
    deleteMut.mutateAsync({ id }).then(() => { toast({ title: "Class deleted" }); refetch(); })
      .catch((e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }));
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Classes / வகுப்புகள்</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Manage school classes and sections</p>
        </div>
        {isAdmin && (
          <Button onClick={() => handleOpen()} className="gap-2"><Plus className="h-4 w-4" /> Add Class</Button>
        )}
      </div>

      {isLoading ? (
        <div className="text-center p-8 text-muted-foreground">Loading...</div>
      ) : !(data as any)?.classes?.length ? (
        <div className="text-center p-12 text-muted-foreground">
          <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>No classes yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(data as any).classes.map((cls: any) => (
            <Card key={cls.id} className="shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{cls.name}</h3>
                      {cls.nameTamil && <p className="text-sm text-muted-foreground font-['Noto_Sans_Tamil']">{cls.nameTamil}</p>}
                    </div>
                  </div>
                  {isAdmin && (
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleOpen(cls)}><Pencil className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(cls.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  )}
                </div>
                {cls.description && <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{cls.description}</p>}
                <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
                  <span>{cls.studentCount ?? 0} students</span>
                  <span>{cls.subjectCount ?? 0} subjects</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editId ? "Edit Class" : "Add Class"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Class Name *</Label>
              <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Class 10 Section A" />
            </div>
            <div className="space-y-1.5">
              <Label>Name in Tamil</Label>
              <Input className="font-['Noto_Sans_Tamil']" value={form.nameTamil} onChange={e => setForm(f => ({ ...f, nameTamil: e.target.value }))} placeholder="வகுப்பு பெயர்" />
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} />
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
