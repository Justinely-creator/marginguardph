const phpCurrencyFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatPhpCurrency(value: number): string {
  return phpCurrencyFormatter.format(Number.isFinite(value) ? value : 0)
}
