
package com.iiitb.academicerp.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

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
        LocalDate disbursementDate
) {
}
