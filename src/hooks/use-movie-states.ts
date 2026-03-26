"use client";

import {
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type DocumentData,
} from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import { normalizeMovieState } from "@/lib/catalog";
import { firestore } from "@/lib/firebase/client";
import type { MovieState, RatingValue, SyncSnapshot } from "@/types/movie";

type PendingMutation = {
  mutationId: number;
  state: MovieState;
};

type UpdateInput = {
  watched?: boolean;
  rating?: RatingValue | null;
};

function toRecord(snapshot: DocumentData, movieId: string): MovieState {
  return normalizeMovieState(movieId, {
    watched: snapshot.watched,
    rating: snapshot.rating,
    updatedAt:
      typeof snapshot.updatedAt?.toDate === "function"
        ? snapshot.updatedAt.toDate().toISOString()
        : null,
  });
}

export function useMovieStates(uid: string, validMovieIds: Set<string>, onError: (message: string) => void) {
  const [remoteStates, setRemoteStates] = useState<Record<string, MovieState>>({});
  const [pending, setPending] = useState<Record<string, PendingMutation>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const mutationCounter = useRef(0);

  useEffect(() => {
    if (!firestore) {
      return;
    }

    return onSnapshot(
      collection(firestore, "users", uid, "movieStates"),
      (snapshot) => {
        const nextStates: Record<string, MovieState> = {};

        snapshot.docs.forEach((entry) => {
          nextStates[entry.id] = toRecord(entry.data(), entry.id);
        });

        setRemoteStates(nextStates);
        setLastSyncedAt(new Date().toISOString());
        setIsLoading(false);
      },
      () => {
        onError("동기화에 실패했습니다. 잠시 후 다시 시도해 주세요.");
        setIsLoading(false);
      },
    );
  }, [onError, uid]);

  const combinedStates = {
    ...remoteStates,
    ...Object.fromEntries(
      Object.entries(pending).map(([movieId, value]) => [movieId, value.state]),
    ),
  };

  const filteredStates = Object.fromEntries(
    Object.entries(combinedStates).filter(([movieId]) => validMovieIds.has(movieId)),
  );

  async function updateMovie(movieId: string, changes: UpdateInput) {
    if (!firestore) {
      onError("Firebase가 연결되지 않았습니다.");
      return;
    }

    const previous = filteredStates[movieId] ?? normalizeMovieState(movieId);
    const nextState = normalizeMovieState(movieId, {
      ...previous,
      ...changes,
      updatedAt: new Date().toISOString(),
    });

    mutationCounter.current += 1;
    const mutationId = mutationCounter.current;

    setPending((currentPending) => ({
      ...currentPending,
      [movieId]: {
        mutationId,
        state: nextState,
      },
    }));

    try {
      await setDoc(
        doc(firestore, "users", uid, "movieStates", movieId),
        {
          watched: nextState.watched,
          rating: nextState.rating,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      setPending((currentPending) => {
        if (currentPending[movieId]?.mutationId !== mutationId) {
          return currentPending;
        }

        const nextPending = { ...currentPending };
        delete nextPending[movieId];
        return nextPending;
      });
    } catch {
      setPending((currentPending) => {
        if (currentPending[movieId]?.mutationId !== mutationId) {
          return currentPending;
        }

        const nextPending = { ...currentPending };
        delete nextPending[movieId];
        return nextPending;
      });
      onError("저장에 실패했습니다. 마지막 변경을 되돌렸습니다.");
    }
  }

  const syncSnapshot: SyncSnapshot = {
    lastSyncedAt,
    pendingCount: Object.keys(pending).length,
  };

  return {
    isLoading,
    movieStates: filteredStates,
    syncSnapshot,
    updateMovie,
  };
}
