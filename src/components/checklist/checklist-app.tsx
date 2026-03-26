"use client";

import { useCatalog } from "@/hooks/use-catalog";
import { getMovieIdSet } from "@/lib/catalog";
import { useMovieStates } from "@/hooks/use-movie-states";
import { useAuth } from "@/components/providers/auth-provider";
import { useAdmin } from "@/hooks/use-admin";
import { useToast } from "@/components/providers/toast-provider";
import type { RatingValue } from "@/types/movie";
import { ChecklistView } from "@/components/checklist/checklist-view";
import { LoadingScreen } from "@/components/common/loading-screen";

export function ChecklistApp() {
  const { user } = useAuth();
  const { isAdmin } = useAdmin();

  if (!user) {
    return null;
  }

  return <ChecklistAppContent key={user.uid} uid={user.uid} userEmail={user.email} isAdmin={isAdmin} />;
}

function ChecklistAppContent({
  uid,
  userEmail,
  isAdmin,
}: {
  uid: string;
  userEmail: string | null;
  isAdmin: boolean;
}) {
  const { pushToast } = useToast();
  const { catalog, isLoading: isCatalogLoading } = useCatalog(pushToast);
  const { isLoading, movieStates, syncSnapshot, updateMovie } = useMovieStates(uid, getMovieIdSet(catalog), pushToast);

  if (isLoading || isCatalogLoading) {
    return <LoadingScreen label="체크리스트를 불러오는 중..." />;
  }

  return (
    <ChecklistView
      directors={catalog}
      movieStates={movieStates}
      syncSnapshot={syncSnapshot}
      userEmail={userEmail}
      isAdmin={isAdmin}
      onToggleWatched={(movieId, watched) =>
        updateMovie(movieId, {
          watched,
          rating: watched ? movieStates[movieId]?.rating ?? null : null,
        })
      }
      onSetRating={(movieId, rating: RatingValue) =>
        updateMovie(movieId, {
          watched: true,
          rating,
        })
      }
    />
  );
}
