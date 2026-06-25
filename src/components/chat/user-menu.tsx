"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { LogOut, User as UserIcon, Sparkles, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export function UserMenu() {
  const { data: session, status } = useSession();

  if (status !== "authenticated") {
    return (
      <div className="flex items-center gap-1.5">
        <Link href="/login">
          <Button
            size="sm"
            variant="ghost"
            className="h-7 px-2.5 text-[11px] font-bold text-zinc-400 hover:text-zinc-200"
          >
            Sign in
          </Button>
        </Link>
        <Link href="/register">
          <Button
            size="sm"
            className="h-7 px-2.5 text-[11px] font-extrabold bg-cyan-500 text-zinc-950 hover:bg-cyan-400"
          >
            Sign up
          </Button>
        </Link>
      </div>
    );
  }

  const initial = (session.user?.name || session.user?.email || "?").charAt(0).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-1.5 rounded-lg border border-white/5 bg-white/5 hover:bg-white/10 px-2 py-1 transition-colors cursor-pointer">
          <div className="flex h-5 w-5 items-center justify-center rounded-md bg-cyan-500 text-[10px] font-black text-zinc-950">
            {initial}
          </div>
          <span className="hidden sm:inline text-[10px] font-bold text-zinc-300 max-w-[100px] truncate">
            {session.user?.name || session.user?.email}
          </span>
          <ChevronDown className="h-3 w-3 text-zinc-500" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52 bg-[#0b0c10] border-white/10">
        <DropdownMenuLabel className="text-xs text-zinc-400 font-mono">
          {session.user?.email}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-white/5" />
        <div className="px-2 py-1.5 flex items-center gap-2 text-[11px] text-cyan-400">
          <Sparkles className="h-3 w-3" />
          <span className="font-bold">Synced to cloud</span>
        </div>
        <DropdownMenuSeparator className="bg-white/5" />
        <DropdownMenuItem
          onClick={() => signOut({ callbackUrl: "/chat" })}
          className="text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5 mr-2" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
