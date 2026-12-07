package com.iiitb.academicerp.dto;

public record EmployeeProfileResponse(
        String employeeCode,
        String name,
        String email
) {
}
