package com.iiitb.academicerp.controller;

import com.iiitb.academicerp.dto.EmployeeProfileResponse;
import com.iiitb.academicerp.service.EmployeeService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final EmployeeService employeeService;

    public AuthController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    /** Available to both ADMIN and USER. Returns the profile including the role. */
    @GetMapping("/me")
    public EmployeeProfileResponse getCurrentEmployee(Authentication authentication) {
        return employeeService.getProfile(authentication.getName());
    }
}
