import { Skeleton } from "@/components/ui/skeleton";

export function FormSkeleton() {
  return (
    <div className="flex w-full flex-col gap-8 md:grid md:grid-cols-[minmax(0,1fr)_16rem] md:items-start md:gap-x-10 md:gap-y-10 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-x-14">
      <Skeleton className="h-11 w-48 md:col-span-2" />
      <div className="flex flex-col gap-8 md:gap-10">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex flex-col gap-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-14 w-full" />
          </div>
        ))}
      </div>
      <Skeleton className="hidden h-80 rounded-3xl md:block" />
    </div>
  );
}
