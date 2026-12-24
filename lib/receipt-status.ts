export function receiptWasSent(value: string | null) {
  return Boolean(value && !value.startsWith("sending:"));
}
