"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LoadingScreen } from "@/components/common/loading-screen";
import { SetupPanel } from "@/components/common/setup-panel";
import { useAuth } from "@/components/providers/auth-provider";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isConfigured, isLoading, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isConfigured && !user) {
      router.replace("/login");
    }
  }, [isConfigured, isLoading, router, user]);

  if (!isConfigured) {
    return <SetupPanel />;
  }

  if (isLoading || !user) {
    return <LoadingScreen label="세션을 확인하는 중..." />;
  }

  return <>{children}</>;
}
