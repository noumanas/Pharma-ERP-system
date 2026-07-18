export function formatInvoiceNumber(branchCode: string, sequenceValue: number): string {
  return `${branchCode}-${String(sequenceValue).padStart(6, "0")}`;
}
