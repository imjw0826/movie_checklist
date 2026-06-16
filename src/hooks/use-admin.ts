"use client";

import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { firestore } from "@/lib/firebase/client";
import { useAuth } from "@/components/providers/auth-provider";

export function useAdmin() {
  const { user, isLoading: authLoading } = useAuth();
  const [remoteIsAdmin, setRemoteIsAdmin] = useState(false);
  const [remoteIsLoading, setRemoteIsLoading] = useState(true);
  const email = user?.email ?? null;
  const canCheckAdmin = Boolean(email && firestore);

  useEffect(() => {
    const db = firestore;

    if (authLoading || !email || !db) {
      return;
    }

    return onSnapshot(
      doc(db, "config/admins"),
      (snap) => {
        const emails: string[] = snap.data()?.emails ?? [];
        setRemoteIsAdmin(emails.includes(email));
        setRemoteIsLoading(false);
      },
      () => {
        // Permission denied means the user is not in the admin list
        setRemoteIsAdmin(false);
        setRemoteIsLoading(false);
      },
    );
  }, [authLoading, email]);

  return {
    isAdmin: canCheckAdmin ? remoteIsAdmin : false,
    isLoading: authLoading || (canCheckAdmin ? remoteIsLoading : false),
  };
}
