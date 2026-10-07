import { Suspense } from "react";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<p className="flex min-h-screen items-center justify-center text-gray-500">Loading…</p>}>
      <ForgotPasswordForm />
    </Suspense>
  );
}
