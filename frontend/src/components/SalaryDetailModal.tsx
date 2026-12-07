import { useEffect } from 'react'
import {
  Calendar,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  User,
  X,
} from 'lucide-react'
import type { SalaryRecord } from '../types/salary'
import { formatCurrency, formatDate, formatMonthYear } from '../utils/format'

interface SalaryDetailModalProps {
  record: SalaryRecord | null
  downloadingKey: string | null
  previewingKey: string | null
  onClose: () => void
  onDownload: (month: number, year: number) => void
  onPreview: (month: number, year: number) => void
}

export function SalaryDetailModal({
  record,
  downloadingKey,
  previewingKey,
  onClose,
  onDownload,
  onPreview,
}: SalaryDetailModalProps) {
  useEffect(() => {
    if (!record) {
      return
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [record, onClose])

  if (!record) {
    return null
  }

  const key = `${record.salaryMonth}-${record.salaryYear}`
  const isDownloading = downloadingKey === key
  const isPreviewing = previewingKey === key
  const allowances = record.allowances ?? 0
  const deductions = record.deductions ?? 0
  const grossEarnings = record.basicSalary + allowances

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-slip-title"
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-icon">
              <FileText size={20} aria-hidden="true" />
            </div>
            <div>
              <h3 id="modal-slip-title">
                Salary Statement — {formatMonthYear(record.salaryMonth, record.salaryYear)}
              </h3>
              <p>Statement ID #{record.salaryId}</p>
            </div>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label="Close salary statement"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-meta-grid">
          <div className="meta-item">
            <span className="meta-label">
              <User size={14} aria-hidden="true" />
              Employee
            </span>
            <strong>{record.employeeName}</strong>
            <span className="meta-sub">{record.employeeCode}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">
              <Calendar size={14} aria-hidden="true" />
              Disbursement Date
            </span>
            <strong>{formatDate(record.disbursementDate)}</strong>
            <span className="meta-sub">
              Pay Period: {String(record.salaryMonth).padStart(2, '0')}/
              {record.salaryYear}
            </span>
          </div>
        </div>

        <div className="statement-table">
          <div className="statement-row">
            <span>Basic Salary</span>
            <span className="num">{formatCurrency(record.basicSalary)}</span>
          </div>
          <div className="statement-row">
            <span>Allowances</span>
            <span className="num text-positive">
              +{formatCurrency(allowances)}
            </span>
          </div>
          <div className="statement-row statement-subtotal">
            <span>Gross Earnings</span>
            <span className="num">{formatCurrency(grossEarnings)}</span>
          </div>
          <div className="statement-row">
            <span>Deductions</span>
            <span className="num text-negative">
              -{formatCurrency(deductions)}
            </span>
          </div>
          <div className="statement-row statement-total">
            <span>Net Disbursed Salary</span>
            <span className="num">{formatCurrency(record.netSalary)}</span>
          </div>
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onPreview(record.salaryMonth, record.salaryYear)}
            disabled={isPreviewing || isDownloading}
          >
            {isPreviewing ? (
              <>
                <Loader2 size={16} className="spin" aria-hidden="true" />
                <span>Opening PDF...</span>
              </>
            ) : (
              <>
                <ExternalLink size={16} aria-hidden="true" />
                <span>Preview PDF</span>
              </>
            )}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onDownload(record.salaryMonth, record.salaryYear)}
            disabled={isDownloading || isPreviewing}
          >
            {isDownloading ? (
              <>
                <Loader2 size={16} className="spin" aria-hidden="true" />
                <span>Downloading...</span>
              </>
            ) : (
              <>
                <Download size={16} aria-hidden="true" />
                <span>Download Salary Slip</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
