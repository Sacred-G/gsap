"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Zap, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({
          title: "Registration failed",
          description: data.error || "Something went wrong.",
          variant: "destructive",
        });
        return;
      }
      const signed = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (signed?.error) {
        toast({ title: "Account created", description: "Please sign in." });
        router.push("/login");
      } else {
        toast({ title: "Welcome!", description: "Account created." });
        router.push("/chat");
        router.refresh();
      }
    } catch (err: any) {
      toast({
        title: "Registration failed",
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
            <h1 className="text-xl font-black tracking-wide">Create account</h1>
            <p className="text-xs text-zinc-500 mt-1">Save chats, artifacts & version history</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-white/5 bg-[#0a0a0d] p-6">
          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-zinc-400">Name (optional)</Label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-zinc-950 border-white/10 text-sm"
              placeholder="Your name"
            />
          </div>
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
              autoComplete="new-password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-zinc-950 border-white/10 text-sm"
              placeholder="At least 6 characters"
            />
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-500 text-zinc-950 hover:bg-cyan-400 font-extrabold"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Create account
          </Button>
          <p className="text-center text-[11px] text-zinc-500">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-cyan-400 hover:text-cyan-300">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
