import { AuthGuard } from "@/components/auth/auth-guard";
import { SettingsApp } from "@/components/settings/settings-app";

export default function SettingsPage() {
  return (
    <AuthGuard>
      <SettingsApp />
    </AuthGuard>
  );
}
