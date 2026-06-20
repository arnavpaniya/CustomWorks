"use client";

import { useEffect, useState } from "react";
import { onIdTokenChanged, User } from "firebase/auth";
import { auth } from "@/lib/firebase";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    try {
      const unsubscribe = onIdTokenChanged(
        auth,
        (firebaseUser) => {
          setUser(firebaseUser);
          if (firebaseUser) {
            firebaseUser.getIdToken().then((token) => {
              document.cookie = `customerToken=${token}; path=/; max-age=3600; SameSite=Lax; Secure`;
            }).catch((err) => {
              console.error("Failed to set customerToken cookie:", err);
            });
          } else {
            document.cookie = "customerToken=; path=/; max-age=0; SameSite=Lax; Secure";
          }
          setLoading(false);
        },
        (error) => {
          console.error("Firebase Auth Error (check API key):", error);
          setLoading(false);
        }
      );
      return () => unsubscribe();
    } catch (error) {
      console.error("Firebase init error:", error);
      setLoading(false);
    }
  }, []);

  return { user, loading };
}
