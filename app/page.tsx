import { SheetTracker } from "@/components/sheet/sheet-tracker"
import { isServerReadOnly, readInternships, readKits } from "@/lib/storage"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  const [initialData, initialKits] = await Promise.all([
    readInternships(),
    readKits(),
  ])
  return (
    <SheetTracker
      initialData={initialData}
      initialKits={initialKits}
      isReadOnlyFs={isServerReadOnly()}
    />
  )
}
