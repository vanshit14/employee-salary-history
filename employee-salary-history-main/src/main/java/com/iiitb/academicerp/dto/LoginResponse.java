
package com.iiitb.academicerp.dto;

public record LoginResponse(
        String token,
        String employeeCode,
        String name,
        String email
) {
}
