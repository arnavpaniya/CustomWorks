"use client";

import { useEffect, useState } from "react";
import { onIdTokenChanged, User } from "firebase/auth";
import { auth } from "@/lib/firebase";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(Boolean(auth));

  useEffect(() => {
    if (!auth) return;
    let unsubscribe: (() => void) | undefined;
    let loadingTimer: ReturnType<typeof setTimeout> | undefined;

    try {
      unsubscribe = onIdTokenChanged(
        auth,
        (firebaseUser) => {
          setUser(firebaseUser);
          setLoading(false);
        },
        (error) => {
          console.error("Firebase Auth Error (check API key):", error);
          setLoading(false);
        }
      );
    } catch (error) {
      console.error("Firebase init error:", error);
      loadingTimer = setTimeout(() => setLoading(false), 0);
    }

    return () => {
      unsubscribe?.();
      if (loadingTimer) clearTimeout(loadingTimer);
    };
  }, []);

  return { user, loading };
}
