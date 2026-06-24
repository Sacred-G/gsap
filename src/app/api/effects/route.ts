import { NextResponse } from "next/server"
import { EFFECTS } from "@/lib/effects"

export async function GET() {
  return NextResponse.json(EFFECTS)
}
