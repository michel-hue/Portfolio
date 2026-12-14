/** « 1 projet », « 4 projets ». */
export function projectCountLabel(count: number) {
  return `${count} ${count > 1 ? "projets" : "projet"}`;
}
