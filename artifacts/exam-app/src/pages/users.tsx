import { useState } from "react";
import { useListUsers, useCreateUser, useUpdateUser, useDeleteUser } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/auth";

type UserForm = { name: string; nameTamil: string; username: string; password: string; email: string; phone: string; role: string; classId: string; rollNumber: string; isActive: boolean };
const empty: UserForm = { name: "", nameTamil: "", username: "", password: "", email: "", phone: "", role: "student", classId: "", rollNumber: "", isActive: true };

function roleColor(role: string) {
  return role === "admin" ? "destructive" : role === "staff" ? "default" : "secondary";
}

export default function Users() {
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<UserForm>(empty);

  const { data, isLoading, refetch } = useListUsers({ search: search || undefined, role: roleFilter === "all" ? undefined : roleFilter as any });
  const createMut = useCreateUser();
  const updateMut = useUpdateUser();
  const deleteMut = useDeleteUser();

  const handleOpen = (user?: any) => {
    if (user) {
      setEditId(user.id);
      setForm({ ...empty, ...user, classId: user.classId?.toString() ?? "", password: "" });
    } else {
      setEditId(null);
      setForm(empty);
    }
    setOpen(true);
  };

  const handleSave = () => {
    const payload: any = {
      name: form.name, nameTamil: form.nameTamil || undefined, username: form.username,
      email: form.email || undefined, phone: form.phone || undefined,
      role: form.role as any, classId: form.classId ? Number(form.classId) : undefined,
      rollNumber: form.rollNumber || undefined, isActive: form.isActive,
    };
    if (!editId) payload.password = form.password;

    const p = editId
      ? updateMut.mutateAsync({ id: editId, data: payload })
      : createMut.mutateAsync({ data: payload });

    p.then(() => { toast({ title: editId ? "User updated" : "User created" }); setOpen(false); refetch(); })
      .catch((e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }));
  };

  const handleDelete = (id: number) => {
    if (!confirm("Delete this user?")) return;
    deleteMut.mutateAsync({ id }).then(() => { toast({ title: "User deleted" }); refetch(); })
      .catch((e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }));
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Users / பயனர்கள்</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Manage admin, staff and student accounts</p>
        </div>
        {isAdmin && (
          <Button onClick={() => handleOpen()} className="gap-2"><Plus className="h-4 w-4" /> Add User</Button>
        )}
      </div>

      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search users..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All roles</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="staff">Staff</SelectItem>
                <SelectItem value="student">Student</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading...</div>
          ) : !(data as any)?.users?.length ? (
            <div className="p-8 text-center text-muted-foreground">No users found.</div>
          ) : (
            <div className="divide-y">
              {(data as any).users.map((u: any) => (
                <div key={u.id} className="flex items-center justify-between px-6 py-3 hover:bg-muted/40">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
                      {u.name?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{u.name}</p>
                      {u.nameTamil && <p className="text-xs text-muted-foreground font-['Noto_Sans_Tamil']">{u.nameTamil}</p>}
                      <p className="text-xs text-muted-foreground">@{u.username} · {u.email || "—"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={roleColor(u.role) as any}>{u.role}</Badge>
                    {!u.isActive && <Badge variant="outline" className="text-xs text-red-500">Inactive</Badge>}
                    {isAdmin && (
                      <>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpen(u)}><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(u.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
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
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editId ? "Edit User" : "Add User"}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Name *</Label>
              <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Full name" />
            </div>
            <div className="space-y-1.5">
              <Label>Name Tamil</Label>
              <Input className="font-['Noto_Sans_Tamil']" value={form.nameTamil} onChange={e => setForm(f => ({ ...f, nameTamil: e.target.value }))} placeholder="தமிழ் பெயர்" />
            </div>
            <div className="space-y-1.5">
              <Label>Username *</Label>
              <Input value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} placeholder="username" />
            </div>
            {!editId && (
              <div className="space-y-1.5">
                <Label>Password *</Label>
                <Input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" />
              </div>
            )}
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="email@school.edu" />
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91..." />
            </div>
            <div className="space-y-1.5">
              <Label>Role *</Label>
              <Select value={form.role} onValueChange={v => setForm(f => ({ ...f, role: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                  <SelectItem value="student">Student</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {form.role === "student" && (
              <div className="space-y-1.5">
                <Label>Roll Number</Label>
                <Input value={form.rollNumber} onChange={e => setForm(f => ({ ...f, rollNumber: e.target.value }))} placeholder="Roll no." />
              </div>
            )}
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
