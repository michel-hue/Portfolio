"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Identifiant de la section affichée : la dernière dont le haut a dépassé
 * 40 % de la hauteur de l'écran. Les identifiants suivent l'ordre de la page.
 */
export function useActiveSection(ids: readonly string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const update = () => {
      let current: string | null = null;
      for (const id of ids) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= window.innerHeight * 0.4) {
          current = id;
        }
      }
      setActive(current);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ids, pathname]);

  return active;
}
