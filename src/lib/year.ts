import { cacheLife } from "next/cache";

/** Année courante, mise en cache (recalculée au plus une fois par jour). */
export async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
