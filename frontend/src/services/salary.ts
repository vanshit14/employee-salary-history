import type { SalaryRecord } from '../types/salary'
import {
  ApiError,
  IS_MOCK_API,
  authenticatedFetch,
  extractErrorMessage,
} from './api'
import { getStoredUser } from './auth'
import {
  mockFetchCurrentSalary,
  mockFetchSalaryForMonth,
  mockFetchSalaryHistory,
  mockFetchSalarySlipBlob,
} from './mockData'

function getActiveUserEmail(): string {
  return getStoredUser()?.email ?? 'rahul@example.com'
}

export async function fetchCurrentSalary(): Promise<SalaryRecord> {
  if (IS_MOCK_API) {
    return mockFetchCurrentSalary(getActiveUserEmail())
  }
  const response = await authenticatedFetch('/api/employee/salary')
  if (!response.ok) {
    const message = await extractErrorMessage(
      response,
      'Could not load current salary.',
    )
    throw new ApiError(response.status, message)
  }
  return (await response.json()) as SalaryRecord
}

export async function fetchSalaryHistory(): Promise<SalaryRecord[]> {
  if (IS_MOCK_API) {
    return mockFetchSalaryHistory(getActiveUserEmail())
  }
  const response = await authenticatedFetch('/api/employee/salary/history')
  if (!response.ok) {
    const message = await extractErrorMessage(
      response,
      'Could not load salary disbursement history.',
    )
    throw new ApiError(response.status, message)
  }
  return (await response.json()) as SalaryRecord[]
}

export async function fetchSalaryForMonth(
  month: number,
  year: number,
): Promise<SalaryRecord> {
  if (IS_MOCK_API) {
    return mockFetchSalaryForMonth(getActiveUserEmail(), month, year)
  }
  const response = await authenticatedFetch(
    `/api/employee/salary/${month}/${year}`,
  )
  if (!response.ok) {
    const fallback = `No salary disbursement record found for ${month}/${year}.`
    const message = await extractErrorMessage(response, fallback)
    throw new ApiError(
      response.status,
      response.status === 500 ? fallback : message,
    )
  }
  return (await response.json()) as SalaryRecord
}

function parseFilenameFromHeader(
  disposition: string | null,
  month: number,
  year: number,
): string {
  if (disposition) {
    const match = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/i.exec(disposition)
    if (match?.[1]) {
      return match[1].replace(/['"]/g, '').trim()
    }
  }
  const paddedMonth = String(month).padStart(2, '0')
  return `salary-slip-${paddedMonth}-${year}.pdf`
}

export async function fetchSalarySlipBlob(
  month: number,
  year: number,
): Promise<{ blob: Blob; filename: string }> {
  if (IS_MOCK_API) {
    return mockFetchSalarySlipBlob(getActiveUserEmail(), month, year)
  }
  const response = await authenticatedFetch(
    `/api/employee/salary/${month}/${year}/slip`,
  )

  if (!response.ok) {
    const fallback = `Salary slip is unavailable for ${month}/${year}.`
    const message = await extractErrorMessage(response, fallback)
    throw new ApiError(
      response.status,
      response.status === 500 ? fallback : message,
    )
  }

  const blob = await response.blob()
  const filename = parseFilenameFromHeader(
    response.headers.get('content-disposition'),
    month,
    year,
  )
  return { blob, filename }
}

export async function downloadSalarySlip(
  month: number,
  year: number,
): Promise<string> {
  const { blob, filename } = await fetchSalarySlipBlob(month, year)
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
  return filename
}
