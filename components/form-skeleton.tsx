import { Skeleton } from "@/components/ui/skeleton";

export function FormSkeleton() {
  return (
    <div className="flex w-full max-w-md flex-col gap-8">
      <Skeleton className="h-11 w-48" />
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="flex flex-col gap-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-14 w-full" />
        </div>
      ))}
    </div>
  );
}
