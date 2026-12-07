const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export const MONTH_OPTIONS = MONTH_NAMES.map((label, index) => ({
  value: index + 1,
  label,
}))

export function formatCurrency(amount: number | null | undefined): string {
  return inrFormatter.format(amount ?? 0)
}

export function formatMonthYear(
  month: number,
  year: number,
  short = false,
): string {
  const list = short ? SHORT_MONTH_NAMES : MONTH_NAMES
  const name = list[month - 1] ?? `Month ${month}`
  return `${name} ${year}`
}

export function formatMonthName(month: number): string {
  return MONTH_NAMES[month - 1] ?? `Month ${month}`
}

export function formatDate(isoDate: string | null | undefined): string {
  if (!isoDate) {
    return 'Pending'
  }
  const parsed = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) {
    return isoDate
  }
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}
