import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowDownUp,
  BadgeIndianRupee,
  Building2,
  CalendarDays,
  CheckCircle2,
  Download,
  Eye,
  FileSearch,
  FileText,
  History,
  Loader2,
  LogOut,
  RefreshCw,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { SalaryDetailModal } from '../components/SalaryDetailModal'
import { useAuth } from '../context/auth-context'
import { ApiError } from '../services/api'
import {
  downloadSalarySlip,
  fetchCurrentSalary,
  fetchSalaryForMonth,
  fetchSalaryHistory,
  fetchSalarySlipBlob,
} from '../services/salary'
import type { SalaryRecord } from '../types/salary'
import {
  MONTH_OPTIONS,
  formatCurrency,
  formatDate,
  formatMonthName,
  formatMonthYear,
} from '../utils/format'

interface StatusNotice {
  type: 'success' | 'error'
  text: string
}

const DEFAULT_YEAR = new Date().getFullYear()
const DEFAULT_MONTH = new Date().getMonth() + 1

export function SalaryDashboard() {
  const { user, logout } = useAuth()

  const [currentSalary, setCurrentSalary] = useState<SalaryRecord | null>(null)
  const [history, setHistory] = useState<SalaryRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [lookupMonth, setLookupMonth] = useState<number>(DEFAULT_MONTH)
  const [lookupYear, setLookupYear] = useState<number>(DEFAULT_YEAR)
  const [lookupLoading, setLookupLoading] = useState(false)
  const [lookupError, setLookupError] = useState<string | null>(null)
  const [lookupResult, setLookupResult] = useState<SalaryRecord | null>(null)

  const [yearFilter, setYearFilter] = useState<string>('ALL')
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc')

  const [selectedRecord, setSelectedRecord] = useState<SalaryRecord | null>(
    null,
  )
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null)
  const [previewingKey, setPreviewingKey] = useState<string | null>(null)
  const [notice, setNotice] = useState<StatusNotice | null>(null)

  const [refreshTick, setRefreshTick] = useState(0)

  const loadPayrollData = useCallback(() => {
    setLoading(true)
    setLoadError(null)
    setRefreshTick((tick) => tick + 1)
  }, [])

  useEffect(() => {
    let cancelled = false

    async function loadInitial() {
      const [historyResult, currentResult] = await Promise.allSettled([
        fetchSalaryHistory(),
        fetchCurrentSalary(),
      ])

      if (cancelled) {
        return
      }

      if (historyResult.status === 'fulfilled') {
        const records = historyResult.value
        setHistory(records)
        setLoadError(null)

        if (currentResult.status === 'fulfilled') {
          setCurrentSalary(currentResult.value)
        } else {
          setCurrentSalary(records[0] ?? null)
        }

        if (records.length > 0) {
          setLookupMonth(records[0].salaryMonth)
          setLookupYear(records[0].salaryYear)
        }
      } else {
        const err = historyResult.reason
        setLoadError(
          err instanceof ApiError
            ? err.message
            : 'Failed to load salary data from server.',
        )
        setHistory([])
        setCurrentSalary(null)
      }

      setLoading(false)
    }

    void loadInitial()

    return () => {
      cancelled = true
    }
  }, [refreshTick])

  const availableYears = useMemo(() => {
    const years = new Set<number>()
    for (const item of history) {
      years.add(item.salaryYear)
    }
    return Array.from(years).sort((a, b) => b - a)
  }, [history])

  const lookupYearOptions = useMemo(() => {
    const years = new Set<number>(availableYears)
    for (let y = DEFAULT_YEAR + 1; y >= Math.min(DEFAULT_YEAR - 6, 2022); y -= 1) {
      years.add(y)
    }
    return Array.from(years).sort((a, b) => b - a)
  }, [availableYears])

  const filteredHistory = useMemo(() => {
    const base =
      yearFilter === 'ALL'
        ? history
        : history.filter((item) => String(item.salaryYear) === yearFilter)

    return [...base].sort((a, b) => {
      const aScore = a.salaryYear * 100 + a.salaryMonth
      const bScore = b.salaryYear * 100 + b.salaryMonth
      return sortOrder === 'desc' ? bScore - aScore : aScore - bScore
    })
  }, [history, yearFilter, sortOrder])

  const summaryStats = useMemo(() => {
    const scope = filteredHistory
    const totalNet = scope.reduce((sum, item) => sum + item.netSalary, 0)
    const totalAllowances = scope.reduce(
      (sum, item) => sum + (item.allowances ?? 0),
      0,
    )
    const totalDeductions = scope.reduce(
      (sum, item) => sum + (item.deductions ?? 0),
      0,
    )
    const avgNet = scope.length > 0 ? totalNet / scope.length : 0
    return {
      count: scope.length,
      totalNet,
      totalAllowances,
      totalDeductions,
      avgNet,
    }
  }, [filteredHistory])

  const handleLookupMonth = async () => {
    setLookupLoading(true)
    setLookupError(null)
    setNotice(null)
    try {
      const record = await fetchSalaryForMonth(lookupMonth, lookupYear)
      setLookupResult(record)
    } catch (err) {
      setLookupResult(null)
      setLookupError(
        err instanceof ApiError
          ? err.message
          : `No salary record found for ${formatMonthYear(lookupMonth, lookupYear)}.`,
      )
    } finally {
      setLookupLoading(false)
    }
  }

  const handleDownloadSlip = async (month: number, year: number) => {
    const key = `${month}-${year}`
    setDownloadingKey(key)
    setNotice(null)
    try {
      const filename = await downloadSalarySlip(month, year)
      setNotice({
        type: 'success',
        text: `Downloaded ${filename} for ${formatMonthYear(month, year)}.`,
      })
    } catch (err) {
      setNotice({
        type: 'error',
        text:
          err instanceof ApiError
            ? err.message
            : `Unable to download salary slip for ${formatMonthYear(month, year)}.`,
      })
    } finally {
      setDownloadingKey(null)
    }
  }

  const handlePreviewSlip = async (month: number, year: number) => {
    const key = `${month}-${year}`
    setPreviewingKey(key)
    setNotice(null)
    try {
      const { blob } = await fetchSalarySlipBlob(month, year)
      const blobUrl = URL.createObjectURL(blob)
      const opened = window.open(blobUrl, '_blank', 'noopener,noreferrer')
      if (!opened) {
        setNotice({
          type: 'error',
          text: 'Pop-up was blocked. Please use Download Slip instead.',
        })
      }
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000)
    } catch (err) {
      setNotice({
        type: 'error',
        text:
          err instanceof ApiError
            ? err.message
            : `Unable to preview salary slip for ${formatMonthYear(month, year)}.`,
      })
    } finally {
      setPreviewingKey(null)
    }
  }

  const latestAllowances = currentSalary?.allowances ?? 0
  const latestDeductions = currentSalary?.deductions ?? 0
  const latestTotalPool =
    (currentSalary?.basicSalary ?? 0) + latestAllowances + latestDeductions
  const basicPct =
    latestTotalPool > 0 && currentSalary
      ? Math.round((currentSalary.basicSalary / latestTotalPool) * 100)
      : 0
  const allowancePct =
    latestTotalPool > 0
      ? Math.round((latestAllowances / latestTotalPool) * 100)
      : 0
  const deductionPct =
    latestTotalPool > 0 ? Math.max(0, 100 - basicPct - allowancePct) : 0

  return (
    <div className="dashboard-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-brand">
            <div className="brand-icon">
              <Building2 size={20} aria-hidden="true" />
            </div>
            <div>
              <span className="brand-title">Academic ERP</span>
              <span className="brand-subtitle">Employee Salary Portal</span>
            </div>
          </div>

          <div className="topbar-right">
            {user && (
              <div className="employee-chip">
                <div className="employee-avatar" aria-hidden="true">
                  {user.name.slice(0, 1).toUpperCase()}
                </div>
                <div className="employee-chip-text">
                  <strong>{user.name}</strong>
                  <span>
                    {user.employeeCode} Â· {user.email}
                  </span>
                </div>
              </div>
            )}

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={loadPayrollData}
              disabled={loading}
              title="Refresh salary data"
            >
              <RefreshCw
                size={16}
                className={loading ? 'spin' : undefined}
                aria-hidden="true"
              />
              <span className="hide-mobile">Refresh</span>
            </button>

            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              onClick={logout}
            >
              <LogOut size={16} aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="page-intro">
          <div>
            <h1>My Salary &amp; Disbursements</h1>
            <p>
              View your latest salary breakdown, track monthly disbursements, and
              download official PDF salary slips.
            </p>
          </div>
        </div>

        {notice && (
          <div
            className={`alert ${
              notice.type === 'success' ? 'alert-success' : 'alert-error'
            }`}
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

        {loadError && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span className="alert-grow">{loadError}</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={loadPayrollData}
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <section className="loading-panel" aria-label="Loading salary data">
            <Loader2 size={28} className="spin" aria-hidden="true" />
            <p>Loading your payroll records...</p>
          </section>
        ) : (
          <>
            <section className="overview-grid">
              <article className="card current-salary-card">
                {currentSalary ? (
                  <>
                    <div className="card-header-row">
                      <div>
                        <span className="eyebrow">
                          <Wallet size={14} aria-hidden="true" />
                          Latest Disbursed Salary
                        </span>
                        <h2>
                          {formatMonthYear(
                            currentSalary.salaryMonth,
                            currentSalary.salaryYear,
                          )}
                        </h2>
                      </div>
                      <span className="status-pill">
                        Disbursed {formatDate(currentSalary.disbursementDate)}
                      </span>
                    </div>

                    <div className="net-pay-hero">
                      <div>
                        <span className="net-pay-label">Net Take-Home Pay</span>
                        <div className="net-pay-value num">
                          {formatCurrency(currentSalary.netSalary)}
                        </div>
                      </div>
                      <div className="hero-actions">
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => setSelectedRecord(currentSalary)}
                        >
                          <Eye size={16} aria-hidden="true" />
                          <span>Breakdown</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() =>
                            void handleDownloadSlip(
                              currentSalary.salaryMonth,
                              currentSalary.salaryYear,
                            )
                          }
                          disabled={
                            downloadingKey ===
                            `${currentSalary.salaryMonth}-${currentSalary.salaryYear}`
                          }
                        >
                          {downloadingKey ===
                          `${currentSalary.salaryMonth}-${currentSalary.salaryYear}` ? (
                            <>
                              <Loader2
                                size={16}
                                className="spin"
                                aria-hidden="true"
                              />
                              <span>Downloading...</span>
                            </>
                          ) : (
                            <>
                              <Download size={16} aria-hidden="true" />
                              <span>Download Slip (PDF)</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="breakdown-tiles">
                      <div className="breakdown-tile">
                        <span className="tile-label">Basic Salary</span>
                        <strong className="num">
                          {formatCurrency(currentSalary.basicSalary)}
                        </strong>
                      </div>
                      <div className="breakdown-tile">
                        <span className="tile-label">Allowances</span>
                        <strong className="num text-positive">
                          +{formatCurrency(latestAllowances)}
                        </strong>
                      </div>
                      <div className="breakdown-tile">
                        <span className="tile-label">Deductions</span>
                        <strong className="num text-negative">
                          -{formatCurrency(latestDeductions)}
                        </strong>
                      </div>
                    </div>

                    <div
                      className="composition-wrap"
                      aria-label="Salary composition"
                    >
                      <div className="composition-bar">
                        <div
                          className="bar-segment bar-basic"
                          style={{ width: `${basicPct}%` }}
                          title={`Basic Salary: ${basicPct}%`}
                        />
                        <div
                          className="bar-segment bar-allowance"
                          style={{ width: `${allowancePct}%` }}
                          title={`Allowances: ${allowancePct}%`}
                        />
                        <div
                          className="bar-segment bar-deduction"
                          style={{ width: `${deductionPct}%` }}
                          title={`Deductions: ${deductionPct}%`}
                        />
                      </div>
                      <div className="composition-legend">
                        <span>
                          <i className="dot dot-basic" /> Basic ({basicPct}%)
                        </span>
                        <span>
                          <i className="dot dot-allowance" /> Allowances (
                          {allowancePct}%)
                        </span>
                        <span>
                          <i className="dot dot-deduction" /> Deductions (
                          {deductionPct}%)
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="empty-state-inline">
                    <Wallet size={28} aria-hidden="true" />
                    <h3>No Salary Records Found</h3>
                    <p>
                      There are currently no salary disbursement records linked
                      to your employee account.
                    </p>
                  </div>
                )}
              </article>

              <div className="kpi-column">
                <article className="card kpi-card">
                  <div className="kpi-icon kpi-icon-blue">
                    <BadgeIndianRupee size={20} aria-hidden="true" />
                  </div>
                  <div>
                    <span className="kpi-label">
                      Total Disbursed (
                      {yearFilter === 'ALL' ? 'All Time' : yearFilter})
                    </span>
                    <strong className="kpi-value num">
                      {formatCurrency(summaryStats.totalNet)}
                    </strong>
                    <span className="kpi-sub">
                      Across {summaryStats.count}{' '}
                      {summaryStats.count === 1 ? 'pay period' : 'pay periods'}
                    </span>
                  </div>
                </article>

                <article className="card kpi-card">
                  <div className="kpi-icon kpi-icon-emerald">
                    <TrendingUp size={20} aria-hidden="true" />
                  </div>
                  <div>
                    <span className="kpi-label">Average Monthly Net Pay</span>
                    <strong className="kpi-value num">
                      {formatCurrency(summaryStats.avgNet)}
                    </strong>
                    <span className="kpi-sub">
                      Allowances: +{formatCurrency(summaryStats.totalAllowances)}
                    </span>
                  </div>
                </article>

                <article className="card kpi-card">
                  <div className="kpi-icon kpi-icon-slate">
                    <CalendarDays size={20} aria-hidden="true" />
                  </div>
                  <div>
                    <span className="kpi-label">Total Deductions</span>
                    <strong className="kpi-value num">
                      {formatCurrency(summaryStats.totalDeductions)}
                    </strong>
                    <span className="kpi-sub">
                      Employee Code: {user?.employeeCode ?? 'â€”'}
                    </span>
                  </div>
                </article>
              </div>
            </section>

            <section
              className="card lookup-card"
              aria-labelledby="lookup-heading"
            >
              <div className="section-header">
                <div className="section-title-group">
                  <FileSearch size={20} aria-hidden="true" />
                  <div>
                    <h2 id="lookup-heading">
                      Month Salary Lookup &amp; Slip Download
                    </h2>
                    <p>
                      Select any month and year to inspect that period&apos;s
                      salary or download its PDF slip directly.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lookup-controls">
                <div className="control-field">
                  <label htmlFor="lookup-month">Month</label>
                  <select
                    id="lookup-month"
                    value={lookupMonth}
                    onChange={(e) => setLookupMonth(Number(e.target.value))}
                  >
                    {MONTH_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="control-field">
                  <label htmlFor="lookup-year">Year</label>
                  <select
                    id="lookup-year"
                    value={lookupYear}
                    onChange={(e) => setLookupYear(Number(e.target.value))}
                  >
                    {lookupYearOptions.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lookup-buttons">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => void handleLookupMonth()}
                    disabled={lookupLoading}
                  >
                    {lookupLoading ? (
                      <>
                        <Loader2 size={16} className="spin" aria-hidden="true" />
                        <span>Checking...</span>
                      </>
                    ) : (
                      <>
                        <FileText size={16} aria-hidden="true" />
                        <span>View Salary</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() =>
                      void handleDownloadSlip(lookupMonth, lookupYear)
                    }
                    disabled={
                      downloadingKey === `${lookupMonth}-${lookupYear}`
                    }
                  >
                    {downloadingKey === `${lookupMonth}-${lookupYear}` ? (
                      <>
                        <Loader2 size={16} className="spin" aria-hidden="true" />
                        <span>Downloading...</span>
                      </>
                    ) : (
                      <>
                        <Download size={16} aria-hidden="true" />
                        <span>Download Slip (PDF)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {lookupError && (
                <div className="alert alert-error lookup-feedback" role="alert">
                  <AlertCircle size={17} aria-hidden="true" />
                  <span>{lookupError}</span>
                </div>
              )}

              {lookupResult && (
                <div className="lookup-result">
                  <div className="lookup-result-header">
                    <div>
                      <span className="lookup-badge">Selected Month</span>
                      <h3>
                        {formatMonthYear(
                          lookupResult.salaryMonth,
                          lookupResult.salaryYear,
                        )}
                      </h3>
                      <p>
                        Disbursed on {formatDate(lookupResult.disbursementDate)}
                      </p>
                    </div>
                    <div className="lookup-result-actions">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setSelectedRecord(lookupResult)}
                      >
                        <Eye size={15} aria-hidden="true" />
                        <span>Full Statement</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() =>
                          void handleDownloadSlip(
                            lookupResult.salaryMonth,
                            lookupResult.salaryYear,
                          )
                        }
                        disabled={
                          downloadingKey ===
                          `${lookupResult.salaryMonth}-${lookupResult.salaryYear}`
                        }
                      >
                        <Download size={15} aria-hidden="true" />
                        <span>Download PDF</span>
                      </button>
                    </div>
                  </div>
                  <div className="lookup-metrics">
                    <div>
                      <span>Basic</span>
                      <strong className="num">
                        {formatCurrency(lookupResult.basicSalary)}
                      </strong>
                    </div>
                    <div>
                      <span>Allowances</span>
                      <strong className="num text-positive">
                        +{formatCurrency(lookupResult.allowances ?? 0)}
                      </strong>
                    </div>
                    <div>
                      <span>Deductions</span>
                      <strong className="num text-negative">
                        -{formatCurrency(lookupResult.deductions ?? 0)}
                      </strong>
                    </div>
                    <div>
                      <span>Net Salary</span>
                      <strong className="num">
                        {formatCurrency(lookupResult.netSalary)}
                      </strong>
                    </div>
                  </div>
                </div>
              )}
            </section>

            <section
              className="card history-card"
              aria-labelledby="history-heading"
            >
              <div className="section-header history-header">
                <div className="section-title-group">
                  <History size={20} aria-hidden="true" />
                  <div>
                    <h2 id="history-heading">
                      Salary Disbursement History
                    </h2>
                    <p>
                      Complete record of monthly salary payouts and downloadable
                      slips.
                    </p>
                  </div>
                </div>

                <div className="history-filters">
                  <div className="filter-group">
                    <label htmlFor="history-year-filter" className="sr-only">
                      Filter by year
                    </label>
                    <select
                      id="history-year-filter"
                      value={yearFilter}
                      onChange={(e) => setYearFilter(e.target.value)}
                    >
                      <option value="ALL">All Years</option>
                      {availableYears.map((year) => (
                        <option key={year} value={String(year)}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() =>
                      setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))
                    }
                  >
                    <ArrowDownUp size={15} aria-hidden="true" />
                    <span>
                      {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}
                    </span>
                  </button>
                </div>
              </div>

              {filteredHistory.length === 0 ? (
                <div className="empty-state">
                  <FileText size={32} aria-hidden="true" />
                  <h3>No Disbursements to Display</h3>
                  <p>
                    {yearFilter === 'ALL'
                      ? 'Your salary disbursement history is empty.'
                      : `No salary disbursements found for ${yearFilter}.`}
                  </p>
                </div>
              ) : (
                <>
                  <div className="table-scroll">
                    <table className="history-table">
                      <thead>
                        <tr>
                          <th>Pay Period</th>
                          <th>Disbursement Date</th>
                          <th className="num-col">Basic Salary</th>
                          <th className="num-col">Allowances</th>
                          <th className="num-col">Deductions</th>
                          <th className="num-col">Net Salary</th>
                          <th className="actions-col">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredHistory.map((item) => {
                          const rowKey = `${item.salaryMonth}-${item.salaryYear}`
                          const isDownloading = downloadingKey === rowKey
                          return (
                            <tr key={item.salaryId}>
                              <td>
                                <div className="period-cell">
                                  <strong>
                                    {formatMonthName(item.salaryMonth)}{' '}
                                    {item.salaryYear}
                                  </strong>
                                  <span>
                                    {String(item.salaryMonth).padStart(2, '0')}
                                    /{item.salaryYear}
                                  </span>
                                </div>
                              </td>
                              <td>{formatDate(item.disbursementDate)}</td>
                              <td className="num-col num">
                                {formatCurrency(item.basicSalary)}
                              </td>
                              <td className="num-col num text-positive">
                                +{formatCurrency(item.allowances ?? 0)}
                              </td>
                              <td className="num-col num text-negative">
                                -{formatCurrency(item.deductions ?? 0)}
                              </td>
                              <td className="num-col num net-cell">
                                {formatCurrency(item.netSalary)}
                              </td>
                              <td className="actions-col">
                                <div className="row-actions">
                                  <button
                                    type="button"
                                    className="btn btn-ghost btn-xs"
                                    onClick={() => setSelectedRecord(item)}
                                  >
                                    <Eye size={14} aria-hidden="true" />
                                    <span>Details</span>
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-secondary btn-xs"
                                    onClick={() =>
                                      void handleDownloadSlip(
                                        item.salaryMonth,
                                        item.salaryYear,
                                      )
                                    }
                                    disabled={isDownloading}
                                  >
                                    {isDownloading ? (
                                      <>
                                        <Loader2
                                          size={14}
                                          className="spin"
                                          aria-hidden="true"
                                        />
                                        <span>Saving...</span>
                                      </>
                                    ) : (
                                      <>
                                        <Download
                                          size={14}
                                          aria-hidden="true"
                                        />
                                        <span>Slip PDF</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="mobile-history-list">
                    {filteredHistory.map((item) => {
                      const rowKey = `${item.salaryMonth}-${item.salaryYear}`
                      const isDownloading = downloadingKey === rowKey
                      return (
                        <div key={item.salaryId} className="mobile-history-card">
                          <div className="mobile-card-top">
                            <div>
                              <strong>
                                {formatMonthYear(
                                  item.salaryMonth,
                                  item.salaryYear,
                                )}
                              </strong>
                              <span>
                                Disbursed {formatDate(item.disbursementDate)}
                              </span>
                            </div>
                            <div className="mobile-net num">
                              {formatCurrency(item.netSalary)}
                            </div>
                          </div>
                          <div className="mobile-card-figures">
                            <div>
                              <span>Basic</span>
                              <strong className="num">
                                {formatCurrency(item.basicSalary)}
                              </strong>
                            </div>
                            <div>
                              <span>Allowances</span>
                              <strong className="num text-positive">
                                +{formatCurrency(item.allowances ?? 0)}
                              </strong>
                            </div>
                            <div>
                              <span>Deductions</span>
                              <strong className="num text-negative">
                                -{formatCurrency(item.deductions ?? 0)}
                              </strong>
                            </div>
                          </div>
                          <div className="mobile-card-actions">
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => setSelectedRecord(item)}
                            >
                              <Eye size={15} aria-hidden="true" />
                              <span>Details</span>
                            </button>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() =>
                                void handleDownloadSlip(
                                  item.salaryMonth,
                                  item.salaryYear,
                                )
                              }
                              disabled={isDownloading}
                            >
                              {isDownloading ? (
                                <>
                                  <Loader2
                                    size={15}
                                    className="spin"
                                    aria-hidden="true"
                                  />
                                  <span>Saving...</span>
                                </>
                              ) : (
                                <>
                                  <Download size={15} aria-hidden="true" />
                                  <span>Download Slip</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </>
              )}
            </section>
          </>
        )}
      </main>

      <SalaryDetailModal
        record={selectedRecord}
        downloadingKey={downloadingKey}
        previewingKey={previewingKey}
        onClose={() => setSelectedRecord(null)}
        onDownload={(month, year) => void handleDownloadSlip(month, year)}
        onPreview={(month, year) => void handlePreviewSlip(month, year)}
      />
    </div>
  )
}
