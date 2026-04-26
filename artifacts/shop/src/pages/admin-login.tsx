import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { ShieldCheck, ArrowLeft } from "lucide-react";

const formSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const { login: setAuth } = useAuth();
  const loginMutation = useLogin();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const res = await loginMutation.mutateAsync({ data: values });
      if (res.user.role !== "admin") {
        toast.error("Access denied", {
          description: "This account is not an administrator.",
        });
        return;
      }
      setAuth(res.token, res.user);
      toast.success("Welcome back, admin");
      setLocation("/admin");
    } catch (error: any) {
      toast.error("Login failed", {
        description: error?.data?.error || "Invalid credentials",
      });
    }
  }

  return (
    <div className="min-h-[100dvh] flex items-center justify-center px-4 bg-zinc-950 text-zinc-100">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.06),transparent_60%)] pointer-events-none" />
      <div className="relative max-w-md w-full space-y-6 bg-zinc-900/80 border border-zinc-800 backdrop-blur-md p-8 md:p-10 rounded-2xl shadow-2xl">
        <Link
          href="/"
          className="inline-flex items-center text-xs text-zinc-400 hover:text-zinc-200 mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1" />
          Back to shop
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center border border-primary/30">
            <ShieldCheck className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold tracking-tight">
              Admin Console
            </h1>
            <p className="text-xs text-zinc-400">Restricted area · authorized personnel only</p>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-zinc-300">Admin email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="admin@nimoautomotives.com"
                      className="bg-zinc-800 border-zinc-700 text-zinc-100 placeholder:text-zinc-500"
                      {...field}
                    />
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
                  <FormLabel className="text-zinc-300">Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      className="bg-zinc-800 border-zinc-700 text-zinc-100"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              className="w-full h-11 rounded-full"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? "Verifying..." : "Sign in to console"}
            </Button>
          </form>
        </Form>

        <p className="text-[11px] text-center text-zinc-500 pt-2">
          All actions in this console are logged.
        </p>
      </div>
    </div>
  );
}
