/** Как в `new-site-admin-old/app/pages/clients/[id].vue` — списки из `users.extra`. */

export function getCardNumbersFromExtra(extra: Record<string, unknown> | null | undefined): string[] {
  if (!extra || typeof extra !== "object") return [];
  const cards = extra.cards;
  if (Array.isArray(cards)) {
    return cards.filter((x): x is string => typeof x === "string" && x.trim() !== "");
  }
  const legacy = extra.card_number;
  if (typeof legacy === "string" && legacy.trim() !== "") return [legacy.trim()];
  return [];
}

export function getBraceletNumbersFromExtra(extra: Record<string, unknown> | null | undefined): string[] {
  if (!extra || typeof extra !== "object") return [];
  const bracelets = extra.bracelets;
  if (Array.isArray(bracelets)) {
    return bracelets.filter((x): x is string => typeof x === "string" && x.trim() !== "");
  }
  const legacy = extra.bracelet_number;
  if (typeof legacy === "string" && legacy.trim() !== "") return [legacy.trim()];
  return [];
}

export function ensureExtraRecord(extra: Record<string, unknown> | null | undefined): Record<string, unknown> {
  if (extra && typeof extra === "object") return { ...extra };
  return {};
}
