import type { UserRole } from './auth'

export interface EmployeeSummary {
  employeeId: number
  employeeCode: string
  name: string
  email: string
  title: string | null
  department: string | null
  role: UserRole
}

export interface SalaryRequest {
  salaryMonth: number
  salaryYear: number
  basicSalary: number
  allowances: number
  deductions: number
  paymentDate: string
  description: string | null
}
