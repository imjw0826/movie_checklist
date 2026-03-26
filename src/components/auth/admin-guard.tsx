"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LoadingScreen } from "@/components/common/loading-screen";
import { SetupPanel } from "@/components/common/setup-panel";
import { useAuth } from "@/components/providers/auth-provider";
import { useAdmin } from "@/hooks/use-admin";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { isConfigured, isLoading: authLoading, user } = useAuth();
  const { isAdmin, isLoading: adminLoading } = useAdmin();
  const router = useRouter();

  const isLoading = authLoading || adminLoading;

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login");
    } else if (!isAdmin) {
      router.replace("/");
    }
  }, [isLoading, user, isAdmin, router]);

  if (!isConfigured) {
    return <SetupPanel />;
  }

  if (isLoading || !user || !isAdmin) {
    return <LoadingScreen label="권한을 확인하는 중..." />;
  }

  return <>{children}</>;
}
