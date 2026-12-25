export function SkeletonCard() {
  return (
    <div
      className="overflow-hidden rounded-2xl border border-[#EAE7F1] bg-white"
      aria-hidden="true"
    >
      <div className="aspect-[4/5] w-full lf-skeleton" />
      <div className="space-y-2.5 p-3">
        <div className="h-4 w-3/4 rounded-md lf-skeleton" />
        <div className="h-3 w-1/2 rounded-md lf-skeleton" />
        <div className="flex items-center justify-between pt-1">
          <div className="h-5 w-16 rounded-md lf-skeleton" />
          <div className="h-8 w-20 rounded-lg lf-skeleton" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8"
      aria-busy="true"
      aria-label="Carregando transmissões"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <SkeletonCard key={idx} />
      ))}
    </div>
  );
}
