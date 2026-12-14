"use client";

import { useEffect } from "react";
import { MotionConfig } from "motion/react";

/**
 * Réglages communs des animations :
 * - « réduire les animations » du système respecté partout (sans brancher le rendu serveur) ;
 * - marque le document comme hydraté (le filet de sécurité du <head> n'a plus lieu de s'appliquer).
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    document.documentElement.classList.add("hydrated");
  }, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
