package com.iiitb.academicerp.dto;

/** One row of the Admin employee list. */
public record EmployeeSummaryDTO(
        Long employeeId,
        String employeeCode,
        String name,
        String email,
        String title,
        String department,
        String role
) {
}
