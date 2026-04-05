/** Нормализация пола из API (строка) в UI-модель 3D и шкал. */
export function mapGenderFromApi(g?: string | null): "male" | "female" {
  const v = String(g ?? "")
    .trim()
    .toLowerCase();
  if (
    v === "female" ||
    v === "f" ||
    v === "женский" ||
    v === "woman" ||
    v === "w"
  ) {
    return "female";
  }
  return "male";
}
