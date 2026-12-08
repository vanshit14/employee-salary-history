package com.iiitb.academicerp.service;

import com.iiitb.academicerp.entity.Employee;
import com.iiitb.academicerp.repository.EmployeeRepository;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

/**
 * Loads the employee for the email inside the JWT and converts the role column
 * into a Spring Security authority (ROLE_ADMIN or ROLE_USER).
 * Login is only through Google OAuth, so no password is stored.
 */
@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final EmployeeRepository employeeRepository;

    public CustomUserDetailsService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        Employee employee = employeeRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Employee not found"));

        return User.builder()
                .username(employee.getEmail())
                .password("") // OAuth-only login: no local password
                .roles(employee.getRole().name())
                .build();
    }
}
