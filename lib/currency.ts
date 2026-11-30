export function formatRs(amountRs: number): string {
  return `Rs. ${Math.round(amountRs).toLocaleString('en-PK')}`;
}