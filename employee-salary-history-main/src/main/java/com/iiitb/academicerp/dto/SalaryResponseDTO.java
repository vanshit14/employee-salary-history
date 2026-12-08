package com.iiitb.academicerp.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Salary record sent to the frontend.
 * netSalary maps to employee_salary.amount and disbursementDate maps to employee_salary.payment_date.
 */
public record SalaryResponseDTO(
        Long salaryId,
        String employeeCode,
        String employeeName,
        Integer salaryMonth,
        Integer salaryYear,
        BigDecimal basicSalary,
        BigDecimal allowances,
        BigDecimal deductions,
        BigDecimal netSalary,
        LocalDate disbursementDate,
        String description
) {
}
