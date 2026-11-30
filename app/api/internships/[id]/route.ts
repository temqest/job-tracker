import { NextResponse } from "next/server"
import { deleteInternship, updateInternship } from "@/lib/storage"
import { UpdateInternshipSchema } from "@/lib/types"

export const dynamic = "force-dynamic"

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const body = await request.json()
    const parsed = UpdateInternshipSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const updated = await updateInternship(id, parsed.data)
    if (!updated) {
      return NextResponse.json(
        { error: "Internship not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ data: updated })
  } catch (error) {
    console.error("Failed to update internship:", error)
    return NextResponse.json(
      { error: "Failed to update internship" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const deleted = await deleteInternship(id)
    if (!deleted) {
      return NextResponse.json(
        { error: "Internship not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ deleted: true })
  } catch (error) {
    console.error("Failed to delete internship:", error)
    return NextResponse.json(
      { error: "Failed to delete internship" },
      { status: 500 }
    )
  }
}
