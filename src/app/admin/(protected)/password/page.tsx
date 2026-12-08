import { redirect } from "next/navigation";
import { ChangePasswordForm } from "@/components/admin/change-password-form";
import { isAdminAuthenticated } from "@/lib/auth";

export default async function AdminPasswordPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  return (
    <>
      <p className="eyebrow text-flame">Security</p>
      <h1 className="display-lg mt-2">Password.</h1>
      <p className="mt-2 text-sm text-muted">Change the admin password without waiting for a reset link.</p>
      <ChangePasswordForm />
    </>
  );
}
