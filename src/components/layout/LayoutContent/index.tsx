"use client";

import Header from "@/components/layout/Header";
import { usePathname } from "next/navigation";

export default function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hideStoreHeader = pathname === '/checkout' || pathname.startsWith('/admin');

  return (
    <>
      {!hideStoreHeader && <Header />}
      <main className={hideStoreHeader ? "h-screen overflow-hidden" : "flex-grow"}>
        {children}
      </main>
    </>
  );
}
