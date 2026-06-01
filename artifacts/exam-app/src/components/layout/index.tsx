import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useLogout } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Library,
  FileText,
  ClipboardList,
  GraduationCap,
  Trophy,
  Award,
  Bell,
  LogOut,
  CheckSquare,
  BarChart3,
  CalendarCheck,
  ScrollText,
  PenLine,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["admin","staff","student"] },
  { name: "Users", href: "/users", icon: Users, roles: ["admin"] },
  { name: "Classes", href: "/classes", icon: BookOpen, roles: ["admin","staff"] },
  { name: "Subjects", href: "/subjects", icon: Library, roles: ["admin","staff"] },
  { name: "Exams", href: "/exams", icon: FileText, roles: ["admin","staff","student"] },
  { name: "Questions", href: "/questions", icon: ClipboardList, roles: ["admin","staff"] },
  { name: "Assignments", href: "/assignments", icon: CheckSquare, roles: ["admin","staff"] },
  { name: "Attempts", href: "/attempts", icon: PenLine, roles: ["admin","staff"] },
  { name: "Grading", href: "/grading", icon: ScrollText, roles: ["admin","staff"] },
  { name: "Results", href: "/results", icon: Award, roles: ["admin","staff","student"] },
  { name: "Leaderboard", href: "/leaderboard", icon: Trophy, roles: ["admin","staff","student"] },
  { name: "Attendance", href: "/attendance", icon: CalendarCheck, roles: ["admin","staff"] },
  { name: "Notifications", href: "/notifications", icon: Bell, roles: ["admin","staff","student"] },
  { name: "Audit Logs", href: "/audit-logs", icon: ScrollText, roles: ["admin"] },
  { name: "Analytics", href: "/analytics", icon: BarChart3, roles: ["admin","staff"] },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const logoutMutation = useLogout();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        logout();
        setLocation("/login");
      },
    });
  };

  const visible = navItems.filter(i => user && i.roles.includes(user.role));

  const Sidebar = () => (
    <aside className="w-64 flex flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground h-full">
      <div className="p-4 flex items-center gap-2 font-bold text-xl tracking-tight border-b border-sidebar-border">
        <GraduationCap className="h-6 w-6 text-accent" />
        <span className="truncate">ExamMgr</span>
      </div>
      <ScrollArea className="flex-1 py-4">
        <nav className="space-y-0.5 px-2">
          {visible.map((item) => {
            const active = location === item.href || (item.href !== "/dashboard" && location.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} onClick={() => setSidebarOpen(false)}>
                <Button
                  variant="ghost"
                  className={`w-full justify-start gap-3 h-9 text-sm ${
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                  }`}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.name}
                </Button>
              </Link>
            );
          })}
        </nav>
      </ScrollArea>
      <div className="p-3 border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-2 py-2 mb-1 rounded-md">
          <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center text-accent-foreground font-bold text-sm shrink-0">
            {user?.name?.charAt(0) || "U"}
          </div>
          <div className="flex flex-col overflow-hidden min-w-0">
            <span className="text-sm font-medium truncate">{user?.name}</span>
            <span className="text-xs text-sidebar-foreground/60 capitalize">{user?.role}</span>
          </div>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 h-9 text-sm gap-3"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex h-full">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-50 flex h-full">
            <Sidebar />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile topbar */}
        <div className="lg:hidden flex items-center gap-3 px-4 py-3 border-b bg-sidebar text-sidebar-foreground">
          <Button variant="ghost" size="icon" className="text-sidebar-foreground" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-5 w-5" />
          </Button>
          <GraduationCap className="h-5 w-5 text-accent" />
          <span className="font-bold">ExamMgr</span>
        </div>
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
