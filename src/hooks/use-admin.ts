"use client";

import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { firestore } from "@/lib/firebase/client";
import { useAuth } from "@/components/providers/auth-provider";

export function useAdmin() {
  const { user, isLoading: authLoading } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!user?.email || !firestore) {
      setIsAdmin(false);
      setIsLoading(false);
      return;
    }

    return onSnapshot(
      doc(firestore, "config/admins"),
      (snap) => {
        const emails: string[] = snap.data()?.emails ?? [];
        setIsAdmin(emails.includes(user.email!));
        setIsLoading(false);
      },
      () => {
        // Permission denied means the user is not in the admin list
        setIsAdmin(false);
        setIsLoading(false);
      },
    );
  }, [authLoading, user?.email]);

  return { isAdmin, isLoading };
}
