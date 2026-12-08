export interface SalaryRecord {
  salaryId: number
  employeeCode: string
  employeeName: string
  salaryMonth: number
  salaryYear: number
  basicSalary: number
  allowances: number | null
  deductions: number | null
  netSalary: number
  disbursementDate: string | null
  description: string | null
}
