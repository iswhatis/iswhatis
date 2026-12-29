export function formatNum(value: number, digits = 2): string {
  return Number.isInteger(value)
    ? String(value)
    : value.toFixed(digits).replace(/0+$/, "").replace(/\.$/, "");
}
