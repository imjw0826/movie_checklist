"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";
import { useAdmin } from "@/hooks/use-admin";
import { useToast } from "@/components/providers/toast-provider";
import { LoadingScreen } from "@/components/common/loading-screen";
import { logout } from "@/lib/firebase/auth";
import { useMovieStates } from "@/hooks/use-movie-states";
import { useCatalog } from "@/hooks/use-catalog";
import { getMovieIdSet } from "@/lib/catalog";
import { SettingsView } from "@/components/settings/settings-view";

export function SettingsApp() {
  const { user } = useAuth();
  const { isAdmin } = useAdmin();

  if (!user) {
    return null;
  }

  return <SettingsAppContent key={user.uid} uid={user.uid} email={user.email} isAdmin={isAdmin} />;
}

function SettingsAppContent({
  uid,
  email,
  isAdmin,
}: {
  uid: string;
  email: string | null;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const { pushToast } = useToast();
  const { catalog, isLoading: isCatalogLoading } = useCatalog(pushToast);
  const { isLoading, movieStates, syncSnapshot } = useMovieStates(uid, getMovieIdSet(catalog), pushToast);

  if (isLoading || isCatalogLoading) {
    return <LoadingScreen label="설정을 불러오는 중..." />;
  }

  return (
    <SettingsView
      uid={uid}
      email={email}
      catalog={catalog}
      movieStates={movieStates}
      syncSnapshot={syncSnapshot}
      isAdmin={isAdmin}
      onLogout={async () => {
        await logout();
        pushToast("로그아웃했습니다.", "success");
        router.replace("/login");
      }}
    />
  );
}
