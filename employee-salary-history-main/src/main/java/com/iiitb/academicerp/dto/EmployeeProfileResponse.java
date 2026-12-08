package com.iiitb.academicerp.dto;

/** Profile of the logged-in user, returned by GET /api/auth/me. */
public record EmployeeProfileResponse(
        String employeeCode,
        String name,
        String email,
        String role
) {
}
