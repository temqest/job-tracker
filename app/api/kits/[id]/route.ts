import { NextResponse } from "next/server"
import { deleteKit, updateKit } from "@/lib/storage"
import { UpdateApplicationKitSchema } from "@/lib/types"

export const dynamic = "force-dynamic"

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const body = await request.json()
    const parsed = UpdateApplicationKitSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const updated = await updateKit(id, parsed.data)
    if (!updated) {
      return NextResponse.json(
        { error: "Application kit not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ data: updated })
  } catch (error) {
    console.error("Failed to update application kit:", error)
    return NextResponse.json(
      { error: "Failed to update application kit" },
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
    const deleted = await deleteKit(id)
    if (!deleted) {
      return NextResponse.json(
        { error: "Application kit not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ deleted: true })
  } catch (error) {
    console.error("Failed to delete application kit:", error)
    return NextResponse.json(
      { error: "Failed to delete application kit" },
      { status: 500 }
    )
  }
}
