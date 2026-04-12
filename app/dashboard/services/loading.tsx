import { TableSkeleton } from "@/components/ui/skeleton";

export default function InvoicesLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="h-8 w-32 bg-zinc-200 animate-pulse rounded-md mb-2" />
          <div className="h-4 w-48 bg-zinc-200 animate-pulse rounded-md" />
        </div>
        <div className="h-9 w-36 bg-zinc-200 animate-pulse rounded-lg" />
      </div>
      <TableSkeleton />
    </div>
  );
}