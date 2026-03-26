"use client";

import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { directors as seedDirectors } from "@/data/directors";
import { normalizeCatalog } from "@/lib/catalog";
import { firestore } from "@/lib/firebase/client";
import type { Director } from "@/types/movie";

const CATALOG_DOCUMENT_PATH = ["catalog", "main"] as const;

export function useCatalog(onError: (message: string) => void) {
  const [catalog, setCatalog] = useState<Director[]>(seedDirectors);
  const [isLoading, setIsLoading] = useState(Boolean(firestore));
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!firestore) {
      return;
    }

    return onSnapshot(
      doc(firestore, ...CATALOG_DOCUMENT_PATH),
      (snapshot) => {
        const payload = snapshot.data();
        const nextCatalog = Array.isArray(payload?.directors) ? normalizeCatalog(payload.directors as Director[]) : seedDirectors;
        setCatalog(nextCatalog);
        setIsLoading(false);
      },
      () => {
        setCatalog(seedDirectors);
        setIsLoading(false);
        onError("카탈로그를 불러오지 못해 기본 목록을 사용합니다.");
      },
    );
  }, [onError]);

  async function saveCatalog(nextCatalog: Director[]) {
    if (!firestore) {
      onError("Firebase가 연결되지 않았습니다.");
      return;
    }

    setIsSaving(true);

    try {
      const normalizedCatalog = normalizeCatalog(nextCatalog);
      await setDoc(
        doc(firestore, ...CATALOG_DOCUMENT_PATH),
        {
          directors: normalizedCatalog,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
      setCatalog(normalizedCatalog);
    } catch {
      onError("관리자 저장에 실패했습니다.");
    } finally {
      setIsSaving(false);
    }
  }

  return {
    catalog,
    isLoading,
    isSaving,
    saveCatalog,
  };
}
