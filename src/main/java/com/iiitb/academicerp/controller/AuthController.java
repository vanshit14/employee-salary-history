
package com.iiitb.academicerp.controller;

import com.iiitb.academicerp.entity.Employee;
import com.iiitb.academicerp.service.EmployeeService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final EmployeeService employeeService;

    public AuthController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentEmployee(
            Authentication authentication) {

        String email = authentication.getName();

        Employee employee = employeeService.getEmployeeByEmail(email);

        return ResponseEntity.ok(Map.of(
                "employeeCode", employee.getEmployeeCode(),
                "name", employee.getName(),
                "email", employee.getEmail(),
                "department", employee.getDepartment(),
                "designation", employee.getDesignation()
        ));
    }
}
