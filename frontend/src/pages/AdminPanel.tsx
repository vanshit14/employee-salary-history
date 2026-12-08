import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { TopBar } from '../components/TopBar'
import { ApiError } from '../services/api'
import {
  createSalaryRecord,
  deleteSalaryRecord,
  fetchAllEmployees,
  fetchEmployeeSalaries,
  updateSalaryRecord,
} from '../services/admin'
import type { EmployeeSummary, SalaryRequest } from '../types/admin'
import type { SalaryRecord } from '../types/salary'
import {
  MONTH_OPTIONS,
  formatCurrency,
  formatDate,
  formatMonthYear,
} from '../utils/format'

interface StatusNotice {
  type: 'success' | 'error'
  text: string
}

interface SalaryFormState {
  salaryMonth: string
  salaryYear: string
  basicSalary: string
  allowances: string
  deductions: string
  paymentDate: string
  description: string
}

const today = new Date()

function emptyForm(): SalaryFormState {
  return {
    salaryMonth: String(today.getMonth() + 1),
    salaryYear: String(today.getFullYear()),
    basicSalary: '',
    allowances: '0',
    deductions: '0',
    paymentDate: today.toISOString().slice(0, 10),
    description: '',
  }
}

function formFromRecord(record: SalaryRecord): SalaryFormState {
  return {
    salaryMonth: String(record.salaryMonth),
    salaryYear: String(record.salaryYear),
    basicSalary: String(record.basicSalary),
    allowances: String(record.allowances ?? 0),
    deductions: String(record.deductions ?? 0),
    paymentDate: record.disbursementDate ?? '',
    description: record.description ?? '',
  }
}

/**
 * Client-side checks for obviously wrong input.
 * Business rules (duplicate month, deductions > gross, payment date before the
 * salary month) are enforced by the backend and its message is shown to the admin.
 */
function validateForm(form: SalaryFormState): string | null {
  const year = Number(form.salaryYear)
  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    return 'Salary year must be a whole number between 2000 and 2100.'
  }
  if (form.basicSalary.trim() === '' || Number(form.basicSalary) <= 0) {
    return 'Basic salary must be greater than 0.'
  }
  if (Number.isNaN(Number(form.allowances)) || Number(form.allowances) < 0) {
    return 'Allowances cannot be negative.'
  }
  if (Number.isNaN(Number(form.deductions)) || Number(form.deductions) < 0) {
    return 'Deductions cannot be negative.'
  }
  if (!form.paymentDate) {
    return 'Payment date is required.'
  }
  return null
}

function toRequest(form: SalaryFormState): SalaryRequest {
  return {
    salaryMonth: Number(form.salaryMonth),
    salaryYear: Number(form.salaryYear),
    basicSalary: Number(form.basicSalary),
    allowances: Number(form.allowances || 0),
    deductions: Number(form.deductions || 0),
    paymentDate: form.paymentDate,
    description: form.description.trim() === '' ? null : form.description.trim(),
  }
}

function errorText(err: unknown, fallback: string): string {
  return err instanceof ApiError ? err.message : fallback
}

export function AdminPanel() {
  const [employees, setEmployees] = useState<EmployeeSummary[]>([])
  const [employeesLoading, setEmployeesLoading] = useState(true)
  const [employeesError, setEmployeesError] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const [selected, setSelected] = useState<EmployeeSummary | null>(null)
  const [salaries, setSalaries] = useState<SalaryRecord[]>([])
  const [salariesLoading, setSalariesLoading] = useState(false)
  const [salariesError, setSalariesError] = useState<string | null>(null)

  const [form, setForm] = useState<SalaryFormState>(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [notice, setNotice] = useState<StatusNotice | null>(null)

  const loadEmployees = useCallback(async () => {
    setEmployeesLoading(true)
    setEmployeesError(null)
    try {
      setEmployees(await fetchAllEmployees())
    } catch (err) {
      setEmployeesError(errorText(err, 'Could not load the employee list.'))
    } finally {
      setEmployeesLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadEmployees()
  }, [loadEmployees])

  const loadSalaries = useCallback(async (employee: EmployeeSummary) => {
    setSalariesLoading(true)
    setSalariesError(null)
    try {
      setSalaries(await fetchEmployeeSalaries(employee.employeeId))
    } catch (err) {
      setSalaries([])
      setSalariesError(errorText(err, 'Could not load salary records.'))
    } finally {
      setSalariesLoading(false)
    }
  }, [])

  const selectEmployee = (employee: EmployeeSummary) => {
    setSelected(employee)
    setEditingId(null)
    setForm(emptyForm())
    setFormError(null)
    setNotice(null)
    setConfirmDeleteId(null)
    void loadSalaries(employee)
  }

  const filteredEmployees = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) {
      return employees
    }
    return employees.filter((e) =>
      [e.employeeCode, e.name, e.email, e.department ?? '', e.title ?? '']
        .join(' ')
        .toLowerCase()
        .includes(q),
    )
  }, [employees, search])

  const netPreview =
    (Number(form.basicSalary) || 0) +
    (Number(form.allowances) || 0) -
    (Number(form.deductions) || 0)

  const updateField = (field: keyof SalaryFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const startEdit = (record: SalaryRecord) => {
    setEditingId(record.salaryId)
    setForm(formFromRecord(record))
    setFormError(null)
    setNotice(null)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(emptyForm())
    setFormError(null)
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!selected) {
      return
    }
    setNotice(null)
    const clientError = validateForm(form)
    if (clientError) {
      setFormError(clientError)
      return
    }
    setFormError(null)
    setSaving(true)
    try {
      const request = toRequest(form)
      if (editingId === null) {
        await createSalaryRecord(selected.employeeId, request)
        setNotice({
          type: 'success',
          text: `Salary for ${formatMonthYear(request.salaryMonth, request.salaryYear)} added for ${selected.name}.`,
        })
      } else {
        await updateSalaryRecord(editingId, request)
        setNotice({
          type: 'success',
          text: `Salary record for ${formatMonthYear(request.salaryMonth, request.salaryYear)} updated.`,
        })
      }
      setEditingId(null)
      setForm(emptyForm())
      await loadSalaries(selected)
    } catch (err) {
      // Server-side validation / duplicate / not-found messages appear here
      setFormError(errorText(err, 'Could not save the salary record.'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (record: SalaryRecord) => {
    if (!selected) {
      return
    }
    setDeletingId(record.salaryId)
    setNotice(null)
    try {
      await deleteSalaryRecord(record.salaryId)
      setNotice({
        type: 'success',
        text: `Deleted salary record for ${formatMonthYear(record.salaryMonth, record.salaryYear)}.`,
      })
      if (editingId === record.salaryId) {
        cancelEdit()
      }
      await loadSalaries(selected)
    } catch (err) {
      setNotice({
        type: 'error',
        text: errorText(err, 'Could not delete the salary record.'),
      })
    } finally {
      setDeletingId(null)
      setConfirmDeleteId(null)
    }
  }

  return (
    <div className="dashboard-shell">
      <TopBar
        subtitle="Admin Panel"
        actions={
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => void loadEmployees()}
            disabled={employeesLoading}
            title="Refresh employee list"
          >
            <RefreshCw
              size={16}
              className={employeesLoading ? 'spin' : undefined}
              aria-hidden="true"
            />
            <span className="hide-mobile">Refresh</span>
          </button>
        }
      />

      <main className="dashboard-main">
        <div className="page-intro">
          <div>
            <h1>Salary Administration</h1>
            <p>
              Admin only: view every employee&apos;s salary history and add,
              correct or remove monthly salary records.
            </p>
          </div>
        </div>

        {notice && (
          <div
            className={`alert ${notice.type === 'success' ? 'alert-success' : 'alert-error'}`}
            role="status"
          >
            {notice.type === 'success' ? (
              <CheckCircle2 size={18} aria-hidden="true" />
            ) : (
              <AlertCircle size={18} aria-hidden="true" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        <section className="card" aria-labelledby="employees-heading">
          <div className="section-header">
            <div className="section-title-group">
              <Users size={20} aria-hidden="true" />
              <div>
                <h2 id="employees-heading">Employees</h2>
                <p>Select an employee to manage their salary records.</p>
              </div>
            </div>
            <div className="search-field">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search code, name, email…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search employees"
              />
            </div>
          </div>

          {employeesError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span className="alert-grow">{employeesError}</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => void loadEmployees()}
              >
                Retry
              </button>
            </div>
          )}

          {employeesLoading ? (
            <div className="inline-loading">
              <Loader2 size={20} className="spin" aria-hidden="true" />
              <span>Loading employees…</span>
            </div>
          ) : (
            <div className="table-scroll">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Title</th>
                    <th>Role</th>
                    <th className="actions-col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="empty-cell">
                        No employees match “{search}”.
                      </td>
                    </tr>
                  ) : (
                    filteredEmployees.map((emp) => (
                      <tr
                        key={emp.employeeId}
                        className={
                          selected?.employeeId === emp.employeeId
                            ? 'row-selected'
                            : undefined
                        }
                      >
                        <td>
                          <strong>{emp.employeeCode}</strong>
                        </td>
                        <td>{emp.name}</td>
                        <td>{emp.email}</td>
                        <td>{emp.department ?? '—'}</td>
                        <td>{emp.title ?? '—'}</td>
                        <td>
                          <span className={`role-pill role-${emp.role.toLowerCase()}`}>
                            {emp.role === 'ADMIN' ? 'Admin' : 'User'}
                          </span>
                        </td>
                        <td className="actions-col">
                          <button
                            type="button"
                            className="btn btn-ghost btn-xs"
                            onClick={() => selectEmployee(emp)}
                          >
                            Manage salary
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selected && (
          <div className="admin-grid">
            <section className="card" aria-labelledby="records-heading">
              <div className="section-header">
                <div className="section-title-group">
                  <ShieldCheck size={20} aria-hidden="true" />
                  <div>
                    <h2 id="records-heading">
                      Salary records — {selected.name} ({selected.employeeCode})
                    </h2>
                    <p>{salaries.length} record(s), newest first.</p>
                  </div>
                </div>
              </div>

              {salariesError && (
                <div className="alert alert-error" role="alert">
                  <AlertCircle size={18} aria-hidden="true" />
                  <span>{salariesError}</span>
                </div>
              )}

              {salariesLoading ? (
                <div className="inline-loading">
                  <Loader2 size={20} className="spin" aria-hidden="true" />
                  <span>Loading salary records…</span>
                </div>
              ) : salaries.length === 0 ? (
                <div className="empty-state">
                  <h3>No salary records yet</h3>
                  <p>Use the form to add the first salary record.</p>
                </div>
              ) : (
                <div className="table-scroll">
                  <table className="history-table">
                    <thead>
                      <tr>
                        <th>Period</th>
                        <th>Paid on</th>
                        <th className="num-col">Basic</th>
                        <th className="num-col">Allow.</th>
                        <th className="num-col">Deduct.</th>
                        <th className="num-col">Net (amount)</th>
                        <th className="actions-col">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {salaries.map((rec) => (
                        <tr
                          key={rec.salaryId}
                          className={editingId === rec.salaryId ? 'row-selected' : undefined}
                        >
                          <td>
                            <strong>{formatMonthYear(rec.salaryMonth, rec.salaryYear, true)}</strong>
                            {rec.description && (
                              <div className="cell-sub">{rec.description}</div>
                            )}
                          </td>
                          <td>{formatDate(rec.disbursementDate)}</td>
                          <td className="num num-col">{formatCurrency(rec.basicSalary)}</td>
                          <td className="num num-col text-positive">
                            {formatCurrency(rec.allowances)}
                          </td>
                          <td className="num num-col text-negative">
                            {formatCurrency(rec.deductions)}
                          </td>
                          <td className="num num-col">
                            <strong>{formatCurrency(rec.netSalary)}</strong>
                          </td>
                          <td className="actions-col">
                            <div className="row-actions">
                              <button
                                type="button"
                                className="btn btn-ghost btn-xs"
                                onClick={() => startEdit(rec)}
                                title="Edit"
                              >
                                <Pencil size={14} aria-hidden="true" />
                                <span>Edit</span>
                              </button>
                              {confirmDeleteId === rec.salaryId ? (
                                <>
                                  <button
                                    type="button"
                                    className="btn btn-outline-danger btn-xs"
                                    onClick={() => void handleDelete(rec)}
                                    disabled={deletingId === rec.salaryId}
                                  >
                                    {deletingId === rec.salaryId ? (
                                      <Loader2 size={14} className="spin" aria-hidden="true" />
                                    ) : (
                                      <Trash2 size={14} aria-hidden="true" />
                                    )}
                                    <span>Confirm</span>
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-ghost btn-xs"
                                    onClick={() => setConfirmDeleteId(null)}
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  className="btn btn-outline-danger btn-xs"
                                  onClick={() => setConfirmDeleteId(rec.salaryId)}
                                  title="Delete"
                                >
                                  <Trash2 size={14} aria-hidden="true" />
                                  <span>Delete</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="card" aria-labelledby="form-heading">
              <div className="section-header">
                <div className="section-title-group">
                  {editingId === null ? (
                    <Plus size={20} aria-hidden="true" />
                  ) : (
                    <Pencil size={20} aria-hidden="true" />
                  )}
                  <div>
                    <h2 id="form-heading">
                      {editingId === null ? 'Add salary record' : `Edit record #${editingId}`}
                    </h2>
                    <p>Net amount = basic + allowances − deductions.</p>
                  </div>
                </div>
              </div>

              <form className="salary-form" onSubmit={(e) => void handleSubmit(e)} noValidate>
                <div className="form-grid">
                  <div className="control-field">
                    <label htmlFor="f-month">Month</label>
                    <select
                      id="f-month"
                      value={form.salaryMonth}
                      onChange={(e) => updateField('salaryMonth', e.target.value)}
                    >
                      {MONTH_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="control-field">
                    <label htmlFor="f-year">Year</label>
                    <input
                      id="f-year"
                      type="number"
                      value={form.salaryYear}
                      onChange={(e) => updateField('salaryYear', e.target.value)}
                    />
                  </div>
                  <div className="control-field">
                    <label htmlFor="f-basic">Basic salary (₹)</label>
                    <input
                      id="f-basic"
                      type="number"
                      step="0.01"
                      value={form.basicSalary}
                      onChange={(e) => updateField('basicSalary', e.target.value)}
                    />
                  </div>
                  <div className="control-field">
                    <label htmlFor="f-allow">Allowances (₹)</label>
                    <input
                      id="f-allow"
                      type="number"
                      step="0.01"
                      value={form.allowances}
                      onChange={(e) => updateField('allowances', e.target.value)}
                    />
                  </div>
                  <div className="control-field">
                    <label htmlFor="f-deduct">Deductions (₹)</label>
                    <input
                      id="f-deduct"
                      type="number"
                      step="0.01"
                      value={form.deductions}
                      onChange={(e) => updateField('deductions', e.target.value)}
                    />
                  </div>
                  <div className="control-field">
                    <label htmlFor="f-date">Payment date</label>
                    <input
                      id="f-date"
                      type="date"
                      value={form.paymentDate}
                      onChange={(e) => updateField('paymentDate', e.target.value)}
                    />
                  </div>
                  <div className="control-field form-wide">
                    <label htmlFor="f-desc">Description (optional)</label>
                    <input
                      id="f-desc"
                      type="text"
                      maxLength={255}
                      value={form.description}
                      onChange={(e) => updateField('description', e.target.value)}
                    />
                  </div>
                </div>

                <div className={`net-preview ${netPreview < 0 ? 'net-preview-bad' : ''}`}>
                  <span>Net amount</span>
                  <strong className="num">{formatCurrency(netPreview)}</strong>
                </div>

                {formError && (
                  <div className="alert alert-error" role="alert">
                    <AlertCircle size={18} aria-hidden="true" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="modal-actions">
                  {editingId !== null && (
                    <button type="button" className="btn btn-ghost" onClick={cancelEdit}>
                      <X size={16} aria-hidden="true" />
                      <span>Cancel edit</span>
                    </button>
                  )}
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? (
                      <Loader2 size={16} className="spin" aria-hidden="true" />
                    ) : (
                      <Save size={16} aria-hidden="true" />
                    )}
                    <span>{editingId === null ? 'Add record' : 'Save changes'}</span>
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  )
}
