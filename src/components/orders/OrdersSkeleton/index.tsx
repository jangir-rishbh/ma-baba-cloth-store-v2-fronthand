export default function OrdersSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="rounded-2xl border border-gray-100 bg-white p-5 animate-pulse">
          <div className="flex gap-4">
            <div className="h-24 w-20 rounded-xl bg-gray-100" />
            <div className="flex-1 space-y-3">
              <div className="h-4 w-2/3 rounded bg-gray-100" />
              <div className="h-3 w-1/3 rounded bg-gray-100" />
              <div className="h-3 w-1/2 rounded bg-gray-100" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
