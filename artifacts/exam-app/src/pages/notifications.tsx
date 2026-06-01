import { useListNotifications, useMarkNotificationRead, useMarkAllNotificationsRead, useCreateNotification } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Bell, BellOff, Plus, Check } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/auth";

type NForm = { title: string; message: string; type: string };
const empty: NForm = { title: "", message: "", type: "announcement" };
const typeIcons: Record<string, string> = { result_published: "📊", exam_scheduled: "📅", announcement: "📢", system: "⚙️", reminder: "⏰" };

export default function Notifications() {
  const { isAdmin, isStaff } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<NForm>(empty);

  const { data, isLoading, refetch } = useListNotifications();
  const markReadMut = useMarkNotificationRead();
  const markAllMut = useMarkAllNotificationsRead();
  const createMut = useCreateNotification();

  const notifications = (data as any)?.notifications ?? [];
  const unread = notifications.filter((n: any) => !n.isRead).length;

  const handleMarkRead = (id: number) => {
    markReadMut.mutateAsync({ id }).then(() => refetch())
      .catch((e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }));
  };

  const handleMarkAll = () => {
    markAllMut.mutateAsync(undefined).then(() => { toast({ title: "All marked as read" }); refetch(); })
      .catch((e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }));
  };

  const handleCreate = () => {
    createMut.mutateAsync({ data: { title: form.title, message: form.message, type: form.type as any } })
      .then(() => { toast({ title: "Notification sent" }); setOpen(false); setForm(empty); refetch(); })
      .catch((e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }));
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Bell className="h-6 w-6" /> Notifications / அறிவிப்புகள்</h1>
          {unread > 0 && <p className="text-muted-foreground text-sm mt-0.5">{unread} unread</p>}
        </div>
        <div className="flex gap-2">
          {unread > 0 && (
            <Button variant="outline" size="sm" onClick={handleMarkAll} className="gap-1">
              <Check className="h-3.5 w-3.5" /> Mark all read
            </Button>
          )}
          {(isAdmin || isStaff) && (
            <Button size="sm" onClick={() => setOpen(true)} className="gap-1"><Plus className="h-3.5 w-3.5" /> Send</Button>
          )}
        </div>
      </div>

      <Card className="shadow-sm">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading...</div>
          ) : !notifications.length ? (
            <div className="p-12 text-center text-muted-foreground"><BellOff className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>No notifications yet.</p></div>
          ) : (
            <div className="divide-y">
              {notifications.map((n: any) => (
                <div key={n.id} className={`flex items-start gap-3 px-6 py-4 hover:bg-muted/40 ${!n.isRead ? "bg-primary/5" : ""}`}>
                  <span className="text-2xl">{typeIcons[n.type] || "🔔"}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`font-medium text-sm ${!n.isRead ? "text-foreground" : "text-muted-foreground"}`}>{n.title}</p>
                      <div className="flex items-center gap-2 shrink-0">
                        {!n.isRead && <div className="h-2 w-2 rounded-full bg-primary shrink-0" />}
                        <p className="text-xs text-muted-foreground whitespace-nowrap">{new Date(n.createdAt).toLocaleDateString("en-IN")}</p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">{n.message}</p>
                  </div>
                  {!n.isRead && (
                    <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => handleMarkRead(n.id)}>
                      <Check className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Send Notification</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Title</Label>
              <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Notification title" />
            </div>
            <div className="space-y-1.5">
              <Label>Message</Label>
              <Textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} rows={3} />
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select value={form.type} onValueChange={v => setForm(f => ({ ...f, type: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="announcement">Announcement</SelectItem>
                  <SelectItem value="exam_scheduled">Exam Scheduled</SelectItem>
                  <SelectItem value="result_published">Result Published</SelectItem>
                  <SelectItem value="reminder">Reminder</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!form.title || !form.message || createMut.isPending}>Send</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
