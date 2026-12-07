import type { AuthUser } from '../types/auth'
import type { SalaryRecord } from '../types/salary'
import { ApiError } from './api'

interface MockEmployee {
  employeeCode: string
  name: string
  email: string
  records: SalaryRecord[]
}

function buildRecords(
  baseId: number,
  employeeCode: string,
  employeeName: string,
  periods: Array<{
    month: number
    year: number
    basic: number
    allowances: number
    deductions: number
    disbursementDate: string
  }>,
): SalaryRecord[] {
  return periods
    .map((p, index) => ({
      salaryId: baseId + index,
      employeeCode,
      employeeName,
      salaryMonth: p.month,
      salaryYear: p.year,
      basicSalary: p.basic,
      allowances: p.allowances,
      deductions: p.deductions,
      netSalary: p.basic + p.allowances - p.deductions,
      disbursementDate: p.disbursementDate,
    }))
    .sort((a, b) => {
      const aKey = a.salaryYear * 100 + a.salaryMonth
      const bKey = b.salaryYear * 100 + b.salaryMonth
      return bKey - aKey
    })
}

export const MOCK_OAUTH_ACCOUNTS: AuthUser[] = [
  { employeeCode: 'EMP-1001', name: 'Rahul Sharma', email: 'rahul@example.com' },
  { employeeCode: 'EMP-1002', name: 'Priya Nair', email: 'priya@example.com' },
  { employeeCode: 'EMP-1003', name: 'Amit Verma', email: 'amit@example.com' },
]

const MOCK_EMPLOYEES: MockEmployee[] = [
  {
    employeeCode: 'EMP-1001',
    name: 'Rahul Sharma',
    email: 'rahul@example.com',
    records: buildRecords(101, 'EMP-1001', 'Rahul Sharma', [
      { month: 11, year: 2026, basic: 75000, allowances: 18500, deductions: 8200, disbursementDate: '2026-11-30' },
      { month: 10, year: 2026, basic: 75000, allowances: 18500, deductions: 8200, disbursementDate: '2026-10-31' },
      { month: 9, year: 2026, basic: 75000, allowances: 16500, deductions: 8000, disbursementDate: '2026-09-30' },
      { month: 8, year: 2026, basic: 75000, allowances: 16500, deductions: 8000, disbursementDate: '2026-08-31' },
      { month: 7, year: 2026, basic: 75000, allowances: 16500, deductions: 8000, disbursementDate: '2026-07-31' },
      { month: 6, year: 2026, basic: 72000, allowances: 15500, deductions: 7600, disbursementDate: '2026-06-30' },
      { month: 5, year: 2026, basic: 72000, allowances: 15500, deductions: 7600, disbursementDate: '2026-05-30' },
      { month: 4, year: 2026, basic: 72000, allowances: 15500, deductions: 7600, disbursementDate: '2026-04-30' },
      { month: 3, year: 2026, basic: 72000, allowances: 20500, deductions: 9100, disbursementDate: '2026-03-31' },
      { month: 2, year: 2026, basic: 68000, allowances: 14000, deductions: 7100, disbursementDate: '2026-02-28' },
      { month: 1, year: 2026, basic: 68000, allowances: 14000, deductions: 7100, disbursementDate: '2026-01-31' },
      { month: 12, year: 2025, basic: 68000, allowances: 19000, deductions: 7900, disbursementDate: '2025-12-31' },
      { month: 11, year: 2025, basic: 68000, allowances: 14000, deductions: 7100, disbursementDate: '2025-11-29' },
      { month: 10, year: 2025, basic: 68000, allowances: 14000, deductions: 7100, disbursementDate: '2025-10-31' },
    ]),
  },
  {
    employeeCode: 'EMP-1002',
    name: 'Priya Nair',
    email: 'priya@example.com',
    records: buildRecords(201, 'EMP-1002', 'Priya Nair', [
      { month: 11, year: 2026, basic: 88000, allowances: 22000, deductions: 10500, disbursementDate: '2026-11-30' },
      { month: 10, year: 2026, basic: 88000, allowances: 22000, deductions: 10500, disbursementDate: '2026-10-31' },
      { month: 9, year: 2026, basic: 88000, allowances: 20000, deductions: 10200, disbursementDate: '2026-09-30' },
      { month: 8, year: 2026, basic: 88000, allowances: 20000, deductions: 10200, disbursementDate: '2026-08-31' },
      { month: 7, year: 2026, basic: 84000, allowances: 19000, deductions: 9800, disbursementDate: '2026-07-31' },
      { month: 6, year: 2026, basic: 84000, allowances: 19000, deductions: 9800, disbursementDate: '2026-06-30' },
      { month: 12, year: 2025, basic: 80000, allowances: 21000, deductions: 9600, disbursementDate: '2025-12-31' },
    ]),
  },
  {
    employeeCode: 'EMP-1003',
    name: 'Amit Verma',
    email: 'amit@example.com',
    records: buildRecords(301, 'EMP-1003', 'Amit Verma', [
      { month: 11, year: 2026, basic: 62000, allowances: 12500, deductions: 6100, disbursementDate: '2026-11-30' },
      { month: 10, year: 2026, basic: 62000, allowances: 12500, deductions: 6100, disbursementDate: '2026-10-31' },
      { month: 9, year: 2026, basic: 62000, allowances: 12500, deductions: 6100, disbursementDate: '2026-09-30' },
      { month: 8, year: 2026, basic: 60000, allowances: 11500, deductions: 5800, disbursementDate: '2026-08-31' },
      { month: 12, year: 2025, basic: 60000, allowances: 15000, deductions: 6200, disbursementDate: '2025-12-31' },
    ]),
  },
]

function delay(ms = 220): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function findEmployeeByEmail(email: string): MockEmployee {
  const employee = MOCK_EMPLOYEES.find(
    (item) => item.email.toLowerCase() === email.toLowerCase(),
  )
  return employee ?? MOCK_EMPLOYEES[0]
}

export function createMockToken(email: string): string {
  return `mock-jwt.${btoa(email)}.signature`
}

export async function mockFetchProfile(token: string): Promise<AuthUser> {
  await delay(180)
  const parts = token.split('.')
  let email = 'rahul@example.com'
  if (parts.length >= 2) {
    try {
      email = atob(parts[1])
    } catch {
      email = 'rahul@example.com'
    }
  }
  const employee = findEmployeeByEmail(email)
  return {
    employeeCode: employee.employeeCode,
    name: employee.name,
    email: employee.email,
  }
}

export async function mockFetchSalaryHistory(
  email: string,
): Promise<SalaryRecord[]> {
  await delay(220)
  return [...findEmployeeByEmail(email).records]
}

export async function mockFetchCurrentSalary(
  email: string,
): Promise<SalaryRecord> {
  await delay(180)
  const records = findEmployeeByEmail(email).records
  if (records.length === 0) {
    throw new ApiError(500, 'No salary records found')
  }
  return records[0]
}

export async function mockFetchSalaryForMonth(
  email: string,
  month: number,
  year: number,
): Promise<SalaryRecord> {
  await delay(200)
  const record = findEmployeeByEmail(email).records.find(
    (item) => item.salaryMonth === month && item.salaryYear === year,
  )
  if (!record) {
    throw new ApiError(
      404,
      `No salary disbursement record found for ${month}/${year}.`,
    )
  }
  return record
}

function escapePdfText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
}

function createSalarySlipPdfBlob(record: SalaryRecord): Blob {
  const lines: Array<{ text: string; bold?: boolean; size?: number; y: number }> = [
    { text: 'ACADEMIC ERP - SALARY SLIP (PREVIEW)', bold: true, size: 18, y: 740 },
    { text: 'Employee Details', bold: true, size: 12, y: 700 },
    { text: `Employee Code: ${record.employeeCode}`, y: 680 },
    { text: `Employee Name: ${record.employeeName}`, y: 662 },
    {
      text: `Salary Month: ${String(record.salaryMonth).padStart(2, '0')}/${record.salaryYear}`,
      y: 644,
    },
    { text: 'Salary Breakdown', bold: true, size: 12, y: 608 },
    { text: `Basic Salary: INR ${record.basicSalary.toFixed(2)}`, y: 588 },
    { text: `Allowances: INR ${(record.allowances ?? 0).toFixed(2)}`, y: 570 },
    { text: `Deductions: INR ${(record.deductions ?? 0).toFixed(2)}`, y: 552 },
    {
      text: `Net Salary: INR ${record.netSalary.toFixed(2)}`,
      bold: true,
      size: 13,
      y: 518,
    },
    {
      text: `Disbursement Date: ${record.disbursementDate ?? 'Pending'}`,
      y: 496,
    },
  ]

  const streamContent = lines
    .map((line) => {
      const font = line.bold ? 'F2' : 'F1'
      const size = line.size ?? 11
      return `BT /${font} ${size} Tf 56 ${line.y} Td (${escapePdfText(line.text)}) Tj ET`
    })
    .join('\n')

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ]

  let pdf = '%PDF-1.4\n'
  const offsets: number[] = [0]
  for (const obj of objects) {
    offsets.push(pdf.length)
    pdf += obj
  }

  const xrefStart = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n`
  pdf += '0000000000 65535 f \n'
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`

  return new Blob([pdf], { type: 'application/pdf' })
}

export async function mockFetchSalarySlipBlob(
  email: string,
  month: number,
  year: number,
): Promise<{ blob: Blob; filename: string }> {
  const record = await mockFetchSalaryForMonth(email, month, year)
  const blob = createSalarySlipPdfBlob(record)
  const paddedMonth = String(month).padStart(2, '0')
  return {
    blob,
    filename: `salary-slip-${paddedMonth}-${year}.pdf`,
  }
}
