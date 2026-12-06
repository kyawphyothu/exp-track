/** Moves the default currency to the front and keeps the rest in their order. */
export function defaultFirst<T extends { code: string }>(list: T[], code: string | null | undefined): T[] {
  if (!code) return list;
  return [...list.filter((c) => c.code === code), ...list.filter((c) => c.code !== code)];
}

/** The first item in the default currency, or else the first item. */
export function pickDefault<T>(list: T[], code: string | null | undefined, codeOf: (item: T) => string): T | undefined {
  return list.find((item) => codeOf(item) === code) ?? list[0];
}
