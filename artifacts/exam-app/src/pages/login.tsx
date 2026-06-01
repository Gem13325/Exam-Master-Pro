import { useState } from "react";
import { useLocation } from "wouter";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { GraduationCap, BookOpen, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export default function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const loginMutation = useLogin();
  const [error, setError] = useState("");

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  function onSubmit(values: z.infer<typeof loginSchema>) {
    setError("");
    loginMutation.mutate(
      { data: values },
      {
        onSuccess: (data) => {
          login(data.user, data.token);
          setLocation("/dashboard");
        },
        onError: (err: any) => {
          setError(err.message || "Invalid username or password");
        },
      }
    );
  }

  const fillDemo = (role: string) => {
    form.setValue("username", role);
    form.setValue("password", `${role}123`);
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:flex-none lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <div className="flex flex-col gap-2 mb-8">
            <div className="flex items-center gap-2 text-primary">
              <GraduationCap className="h-8 w-8" />
              <span className="text-2xl font-bold tracking-tight">ExamMgr</span>
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-4">
              Sign in to your account
            </h2>
            <p className="text-sm text-slate-600">
              தமிழ்நாடு பள்ளிக்கல்வி துறை
            </p>
          </div>

          <Card className="border-0 shadow-xl shadow-slate-200/50">
            <CardContent className="pt-6">
              {error && (
                <Alert variant="destructive" className="mb-6">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <Label>Username / பயனர் பெயர்</Label>
                        <FormControl>
                          <Input placeholder="Enter username" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <Label>Password / கடவுச்சொல்</Label>
                        <FormControl>
                          <Input type="password" placeholder="••••••••" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button 
                    type="submit" 
                    className="w-full" 
                    size="lg"
                    disabled={loginMutation.isPending}
                  >
                    {loginMutation.isPending ? "Signing in..." : "Sign in"}
                  </Button>
                </form>
              </Form>
            </CardContent>
            <CardFooter className="flex flex-col bg-slate-50/50 border-t px-6 py-4 gap-4 rounded-b-lg">
              <p className="text-xs text-center text-slate-500 font-medium">Demo Accounts</p>
              <div className="grid grid-cols-3 gap-2 w-full">
                <Button variant="outline" size="sm" onClick={() => fillDemo("admin")} className="text-xs">Admin</Button>
                <Button variant="outline" size="sm" onClick={() => fillDemo("staff")} className="text-xs">Staff</Button>
                <Button variant="outline" size="sm" onClick={() => fillDemo("student")} className="text-xs">Student</Button>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
      <div className="hidden lg:block relative w-0 flex-1 bg-primary">
        <div className="absolute inset-0 h-full w-full bg-[url('https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-20 mix-blend-multiply" />
        <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-primary-foreground text-center bg-gradient-to-t from-primary/90 to-transparent">
          <BookOpen className="h-16 w-16 mb-6 opacity-80" />
          <h1 className="text-4xl font-bold mb-4 font-['Noto_Sans_Tamil']">தேர்வு மேலாண்மை</h1>
          <p className="text-xl max-w-xl opacity-90 leading-relaxed font-light">
            A precise, authoritative exam management platform built for Tamil Nadu schools. 
            Structured, clear, and deeply functional.
          </p>
        </div>
      </div>
    </div>
  );
}
