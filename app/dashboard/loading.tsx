import { StatsSkeleton, TableSkeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div>
        <div className="h-8 w-64 bg-zinc-200 animate-pulse rounded-md mb-2" />
        <div className="h-4 w-40 bg-zinc-200 animate-pulse rounded-md" />
      </div>
      <StatsSkeleton />
      <TableSkeleton />
    </div>
  );
}