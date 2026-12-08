import type { EmployeeSummary, SalaryRequest } from '../types/admin'
import type { SalaryRecord } from '../types/salary'
import { authenticatedFetch, ensureOk } from './api'

/** Admin-only API calls. The backend returns 403 for a Normal User. */

export async function fetchAllEmployees(): Promise<EmployeeSummary[]> {
  const response = await authenticatedFetch('/api/admin/employees')
  await ensureOk(response, 'Could not load the employee list.')
  return (await response.json()) as EmployeeSummary[]
}

export async function fetchEmployeeSalaries(
  employeeId: number,
): Promise<SalaryRecord[]> {
  const response = await authenticatedFetch(
    `/api/admin/employees/${employeeId}/salaries`,
  )
  await ensureOk(response, 'Could not load salary records for this employee.')
  return (await response.json()) as SalaryRecord[]
}

export async function createSalaryRecord(
  employeeId: number,
  request: SalaryRequest,
): Promise<SalaryRecord> {
  const response = await authenticatedFetch(
    `/api/admin/employees/${employeeId}/salaries`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    },
  )
  await ensureOk(response, 'Could not save the salary record.')
  return (await response.json()) as SalaryRecord
}

export async function updateSalaryRecord(
  salaryId: number,
  request: SalaryRequest,
): Promise<SalaryRecord> {
  const response = await authenticatedFetch(`/api/admin/salaries/${salaryId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })
  await ensureOk(response, 'Could not update the salary record.')
  return (await response.json()) as SalaryRecord
}

export async function deleteSalaryRecord(salaryId: number): Promise<void> {
  const response = await authenticatedFetch(`/api/admin/salaries/${salaryId}`, {
    method: 'DELETE',
  })
  await ensureOk(response, 'Could not delete the salary record.')
}
