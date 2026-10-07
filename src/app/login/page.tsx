import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-gray-50 px-4 py-12">
      <Suspense fallback={<p className="text-gray-500">Loading…</p>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
