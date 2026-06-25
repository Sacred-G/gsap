"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Zap, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const callbackUrl = params.get("callbackUrl") || "/chat";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (res?.error) {
        toast({
          title: "Sign in failed",
          description: "Invalid email or password.",
          variant: "destructive",
        });
      } else {
        toast({ title: "Welcome back!", description: "Signed in successfully." });
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (err: any) {
      toast({
        title: "Sign in failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#060608] text-zinc-100">
      <div className="pointer-events-none absolute inset-0 opacity-10">
        <div className="absolute top-1/3 left-1/3 h-[500px] w-[500px] rounded-full bg-cyan-500/25 blur-[120px]" />
        <div className="absolute bottom-0 right-1/3 h-[500px] w-[500px] rounded-full bg-violet-600/15 blur-[150px]" />
      </div>

      <div className="relative z-10 w-full max-w-sm px-6">
        <div className="mb-6 flex flex-col items-center gap-3">
          <Link href="/" className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500 text-[#070709] shadow-[0_0_20px_rgba(6,182,212,0.4)]">
            <Zap className="h-5 w-5 fill-current" />
          </Link>
          <div className="text-center">
            <h1 className="text-xl font-black tracking-wide">GSAP Lab</h1>
            <p className="text-xs text-zinc-500 mt-1">Sign in to sync your chats & artifacts</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-white/5 bg-[#0a0a0d] p-6">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-zinc-400">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-zinc-950 border-white/10 text-sm"
              placeholder="you@example.com"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-zinc-400">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-zinc-950 border-white/10 text-sm"
              placeholder="••••••••"
            />
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-500 text-zinc-950 hover:bg-cyan-400 font-extrabold"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Sign in
          </Button>
          <p className="text-center text-[11px] text-zinc-500">
            No account?{" "}
            <Link href="/register" className="font-bold text-cyan-400 hover:text-cyan-300">
              Create one
            </Link>
          </p>
        </form>

        <p className="mt-6 text-center text-[10px] text-zinc-600">
          Or continue as a guest —{" "}
          <Link href="/chat" className="text-zinc-400 hover:text-zinc-200 underline">
            skip sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen w-full items-center justify-center bg-[#060608] text-zinc-100">
          <Loader2 className="h-5 w-5 animate-spin text-cyan-400" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
