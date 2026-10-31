"use client";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BackendStatusBanner from "@/components/ui/BackendStatusBanner";
import { usePathname } from "next/navigation";

export default function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hideStoreHeader = pathname === '/checkout' || pathname.startsWith('/admin');

  return (
    <>
      <BackendStatusBanner />
      {!hideStoreHeader && <Header />}
      <main className={hideStoreHeader ? "min-h-screen overflow-y-auto" : "flex-grow"}>
        {children}
      </main>
      {!hideStoreHeader && <Footer />}
    </>
  );
}
