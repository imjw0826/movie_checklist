import { AdminGuard } from "@/components/auth/admin-guard";
import { AdminApp } from "@/components/admin/admin-app";

export default function AdminPage() {
  return (
    <AdminGuard>
      <AdminApp />
    </AdminGuard>
  );
}
