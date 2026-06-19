import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/forms/reset-password-form";
import { PageLoader } from "@/components/feedback/state";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
