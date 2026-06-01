import { useListAuditLogs } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollText, Search } from "lucide-react";
import { useState } from "react";

const actionColors: Record<string, any> = {
  CREATE: "default", UPDATE: "secondary", DELETE: "destructive",
  LOGIN: "outline", LOGOUT: "outline", PUBLISH: "default",
  PUBLISH_RESULTS: "default", GRADE: "secondary",
};

export default function AuditLogs() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useListAuditLogs({ limit: 100 });
  const logs = (data as any)?.logs ?? [];

  const filtered = search
    ? logs.filter((l: any) =>
        l.action?.toLowerCase().includes(search.toLowerCase()) ||
        l.entityType?.toLowerCase().includes(search.toLowerCase()) ||
        l.details?.toLowerCase().includes(search.toLowerCase()) ||
        l.userName?.toLowerCase().includes(search.toLowerCase())
      )
    : logs;

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><ScrollText className="h-6 w-6" /> Audit Logs / தணிக்கை பதிவுகள்</h1>
        <p className="text-muted-foreground text-sm mt-0.5">System activity history</p>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search logs..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading...</div>
          ) : !filtered.length ? (
            <div className="p-12 text-center text-muted-foreground">
              <ScrollText className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>No audit logs found.</p>
            </div>
          ) : (
            <div className="divide-y">
              {filtered.map((log: any) => (
                <div key={log.id} className="flex items-start gap-4 px-6 py-3 hover:bg-muted/40">
                  <Badge variant={actionColors[log.action] || "secondary"} className="mt-0.5 shrink-0 min-w-[80px] justify-center text-xs">
                    {log.action}
                  </Badge>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">
                      <span className="font-medium">{log.userName || "System"}</span>
                      <span className="text-muted-foreground"> · {log.entityType} #{log.entityId}</span>
                    </p>
                    {log.details && <p className="text-xs text-muted-foreground mt-0.5">{log.details}</p>}
                  </div>
                  <p className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
                    {new Date(log.createdAt).toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
