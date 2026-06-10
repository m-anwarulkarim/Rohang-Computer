export default function ServiceCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-muted" />
      <div className="p-5 space-y-3">
        <div className="h-3 w-16 bg-muted rounded" />
        <div className="h-4 w-3/4 bg-muted rounded" />
        <div className="h-3 w-full bg-muted rounded" />
        <div className="h-3 w-5/6 bg-muted rounded" />
        <div className="flex items-center justify-between pt-2">
          <div className="h-3 w-20 bg-muted rounded" />
          <div className="h-8 w-20 bg-muted rounded-md" />
        </div>
      </div>
    </div>
  );
}
