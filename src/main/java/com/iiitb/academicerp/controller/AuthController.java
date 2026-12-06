
package com.iiitb.academicerp.controller;

import com.iiitb.academicerp.dto.LoginRequest;
import com.iiitb.academicerp.dto.LoginResponse;
import com.iiitb.academicerp.entity.Employee;
import com.iiitb.academicerp.repository.EmployeeRepository;
import com.iiitb.academicerp.service.JwtService;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final EmployeeRepository employeeRepository;

    public AuthController(
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            EmployeeRepository employeeRepository) {

        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.employeeRepository = employeeRepository;
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.email(),
                        request.password()
                )
        );

        Employee employee = employeeRepository
                .findByEmail(request.email())
                .orElseThrow();

        String token = jwtService.generateToken(employee.getEmail());

        return new LoginResponse(
                token,
                employee.getEmployeeCode(),
                employee.getName(),
                employee.getEmail()
        );
    }
}
