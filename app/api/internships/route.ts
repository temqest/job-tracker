import { NextResponse } from "next/server"
import { z } from "zod"
import {
  createInternship,
  deleteInternshipsBulk,
  readInternships,
} from "@/lib/storage"
import { CreateInternshipSchema } from "@/lib/types"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const rows = await readInternships()
    return NextResponse.json({ data: rows })
  } catch (error) {
    console.error("Failed to read internships:", error)
    return NextResponse.json(
      { error: "Failed to read internships" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = CreateInternshipSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const created = await createInternship(parsed.data)
    return NextResponse.json({ data: created }, { status: 201 })
  } catch (error) {
    console.error("Failed to create internship:", error)
    return NextResponse.json(
      { error: "Failed to create internship" },
      { status: 500 }
    )
  }
}

const BulkDeleteSchema = z.object({
  ids: z.array(z.string().min(1)).min(1),
})

export async function DELETE(request: Request) {
  try {
    const body = await request.json()
    const parsed = BulkDeleteSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const deletedCount = await deleteInternshipsBulk(parsed.data.ids)
    return NextResponse.json({ deletedCount })
  } catch (error) {
    console.error("Failed to delete internships:", error)
    return NextResponse.json(
      { error: "Failed to delete internships" },
      { status: 500 }
    )
  }
}
