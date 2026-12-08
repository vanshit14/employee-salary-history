package com.iiitb.academicerp.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Request body used by the Admin to create or update a salary record. */
public record SalaryRequestDTO(

        @NotNull(message = "Salary month is required")
        @Min(value = 1, message = "Salary month must be between 1 and 12")
        @Max(value = 12, message = "Salary month must be between 1 and 12")
        Integer salaryMonth,

        @NotNull(message = "Salary year is required")
        @Min(value = 2000, message = "Salary year must be 2000 or later")
        @Max(value = 2100, message = "Salary year must be 2100 or earlier")
        Integer salaryYear,

        @NotNull(message = "Basic salary is required")
        @DecimalMin(value = "0.01", message = "Basic salary must be greater than 0")
        @Digits(integer = 10, fraction = 2, message = "Basic salary can have at most 10 digits and 2 decimals")
        BigDecimal basicSalary,

        @PositiveOrZero(message = "Allowances cannot be negative")
        @Digits(integer = 10, fraction = 2, message = "Allowances can have at most 10 digits and 2 decimals")
        BigDecimal allowances,

        @PositiveOrZero(message = "Deductions cannot be negative")
        @Digits(integer = 10, fraction = 2, message = "Deductions can have at most 10 digits and 2 decimals")
        BigDecimal deductions,

        @NotNull(message = "Payment date is required")
        LocalDate paymentDate,

        @Size(max = 255, message = "Description can be at most 255 characters")
        String description
) {
}
