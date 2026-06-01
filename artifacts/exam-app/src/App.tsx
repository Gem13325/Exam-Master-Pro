import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";
import React, { useEffect } from "react";

const Login = React.lazy(() => import("@/pages/login"));
const Dashboard = React.lazy(() => import("@/pages/dashboard"));
const Users = React.lazy(() => import("@/pages/users"));
const Classes = React.lazy(() => import("@/pages/classes"));
const Subjects = React.lazy(() => import("@/pages/subjects"));
const Exams = React.lazy(() => import("@/pages/exams"));
const ExamDetail = React.lazy(() => import("@/pages/exam-detail"));
const Questions = React.lazy(() => import("@/pages/questions"));
const Assignments = React.lazy(() => import("@/pages/assignments"));
const TakeExam = React.lazy(() => import("@/pages/take-exam"));
const Attempts = React.lazy(() => import("@/pages/attempts"));
const Grading = React.lazy(() => import("@/pages/grading"));
const Results = React.lazy(() => import("@/pages/results"));
const Leaderboard = React.lazy(() => import("@/pages/leaderboard"));
const Attendance = React.lazy(() => import("@/pages/attendance"));
const Notifications = React.lazy(() => import("@/pages/notifications"));
const AuditLogs = React.lazy(() => import("@/pages/audit-logs"));
const Analytics = React.lazy(() => import("@/pages/analytics"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function PrivateRoute({ component: Component, ...rest }: any) {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!user) setLocation("/login");
  }, [user, setLocation]);

  if (!user) return null;

  return (
    <Layout>
      <Component {...rest} />
    </Layout>
  );
}

function Router() {
  const { user } = useAuth();

  return (
    <Switch>
      <Route path="/login" component={Login} />
      {user && (
        <Switch>
          <Route path="/" component={() => <PrivateRoute component={Dashboard} />} />
          <Route path="/dashboard" component={() => <PrivateRoute component={Dashboard} />} />
          <Route path="/users" component={() => <PrivateRoute component={Users} />} />
          <Route path="/classes" component={() => <PrivateRoute component={Classes} />} />
          <Route path="/subjects" component={() => <PrivateRoute component={Subjects} />} />
          <Route path="/exams" component={() => <PrivateRoute component={Exams} />} />
          <Route path="/exams/:id" component={({ params }: any) => <PrivateRoute component={ExamDetail} id={params.id} />} />
          <Route path="/take-exam/:id" component={({ params }: any) => <PrivateRoute component={TakeExam} id={params.id} />} />
          <Route path="/questions" component={() => <PrivateRoute component={Questions} />} />
          <Route path="/assignments" component={() => <PrivateRoute component={Assignments} />} />
          <Route path="/attempts" component={() => <PrivateRoute component={Attempts} />} />
          <Route path="/grading" component={() => <PrivateRoute component={Grading} />} />
          <Route path="/results" component={() => <PrivateRoute component={Results} />} />
          <Route path="/leaderboard" component={() => <PrivateRoute component={Leaderboard} />} />
          <Route path="/attendance" component={() => <PrivateRoute component={Attendance} />} />
          <Route path="/notifications" component={() => <PrivateRoute component={Notifications} />} />
          <Route path="/audit-logs" component={() => <PrivateRoute component={AuditLogs} />} />
          <Route path="/analytics" component={() => <PrivateRoute component={Analytics} />} />
          <Route component={() => <Layout><div className="p-8"><NotFound /></div></Layout>} />
        </Switch>
      )}
      {!user && <Route component={Login} />}
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <React.Suspense fallback={
              <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            }>
              <Router />
            </React.Suspense>
          </WouterRouter>
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
