import { NextResponse } from "next/server"
import { createKit, readKits } from "@/lib/storage"
import { CreateApplicationKitSchema } from "@/lib/types"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const kits = await readKits()
    return NextResponse.json({ data: kits })
  } catch (error) {
    console.error("Failed to read application kits:", error)
    return NextResponse.json(
      { error: "Failed to read application kits" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = CreateApplicationKitSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const created = await createKit(parsed.data)
    return NextResponse.json({ data: created }, { status: 201 })
  } catch (error) {
    console.error("Failed to create application kit:", error)
    return NextResponse.json(
      { error: "Failed to create application kit" },
      { status: 500 }
    )
  }
}
