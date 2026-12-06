/** "1 entry", "3 entries": count plus the right word form. */
export function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}
