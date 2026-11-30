import { SheetTracker } from "@/components/sheet/sheet-tracker"
import { readInternships } from "@/lib/storage"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  const initialData = await readInternships()
  return <SheetTracker initialData={initialData} />
}
