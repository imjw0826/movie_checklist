import { AuthGuard } from "@/components/auth/auth-guard";
import { ChecklistApp } from "@/components/checklist/checklist-app";

export default function HomePage() {
  return (
    <AuthGuard>
      <ChecklistApp />
    </AuthGuard>
  );
}
