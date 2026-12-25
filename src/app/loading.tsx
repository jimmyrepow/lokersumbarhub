export default function Loading() {
  return (
    <div className="container-main py-16" role="status" aria-live="polite" aria-label="Memuat halaman">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="skeleton h-8 w-1/2" />
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-4 w-2/3" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="skeleton h-36 w-full rounded-card" />
          <div className="skeleton h-36 w-full rounded-card" />
          <div className="skeleton h-36 w-full rounded-card" />
          <div className="skeleton h-36 w-full rounded-card" />
        </div>
      </div>
    </div>
  );
}
