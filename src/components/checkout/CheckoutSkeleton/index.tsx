export default function CheckoutSkeleton() {
  return (
    <div className="min-h-screen bg-[#fafafa] animate-pulse">
      <div className="h-20 bg-white border-b" />
      <div className="max-w-7xl mx-auto px-4 py-12 grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 h-96 bg-gray-200 rounded-2xl" />
        <div className="lg:col-span-4 h-80 bg-gray-200 rounded-2xl" />
      </div>
    </div>
  );
}
