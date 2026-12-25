export function JobCardSkeleton() {
  return (
    <div className="card-base p-5">
      <div className="flex items-start gap-4">
        <div className="skeleton h-12 w-12 shrink-0 rounded-xl" />
        <div className="flex-1 space-y-2.5">
          <div className="skeleton h-5 w-2/3" />
          <div className="skeleton h-4 w-1/2" />
        </div>
        <div className="skeleton h-8 w-8 rounded-lg" />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <div className="skeleton h-6 w-24 rounded-lg" />
        <div className="skeleton h-6 w-28 rounded-lg" />
        <div className="skeleton h-6 w-20 rounded-lg" />
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
        <div className="skeleton h-5 w-40" />
        <div className="skeleton h-9 w-28 rounded-xl" />
      </div>
    </div>
  );
}
