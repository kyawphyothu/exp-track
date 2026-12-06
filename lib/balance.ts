export type AccountFlows = {
  incomeMinor: number;
  expenseMinor: number;
  transferOutMinor: number;
  transferInMinor: number;
};

export const EMPTY_FLOWS: AccountFlows = {
  incomeMinor: 0,
  expenseMinor: 0,
  transferOutMinor: 0,
  transferInMinor: 0,
};

export function balanceOf(openingMinor: number, flows: AccountFlows): number {
  return (
    openingMinor +
    flows.incomeMinor -
    flows.expenseMinor -
    flows.transferOutMinor +
    flows.transferInMinor
  );
}
