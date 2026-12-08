package com.iiitb.academicerp.controller;

import com.iiitb.academicerp.dto.EmployeeSummaryDTO;
import com.iiitb.academicerp.dto.SalaryRequestDTO;
import com.iiitb.academicerp.dto.SalaryResponseDTO;
import com.iiitb.academicerp.service.EmployeeService;
import com.iiitb.academicerp.service.SalaryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Admin-only endpoints. Protected twice: by the URL rule in SecurityConfig
 * (/api/admin/** requires ROLE_ADMIN) and by @PreAuthorize below.
 */
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final EmployeeService employeeService;
    private final SalaryService salaryService;

    public AdminController(EmployeeService employeeService, SalaryService salaryService) {
        this.employeeService = employeeService;
        this.salaryService = salaryService;
    }

    @GetMapping("/employees")
    public List<EmployeeSummaryDTO> getAllEmployees() {
        return employeeService.getAllEmployees();
    }

    @GetMapping("/employees/{employeeId}/salaries")
    public List<SalaryResponseDTO> getEmployeeSalaries(@PathVariable Long employeeId) {
        return salaryService.getSalaryHistoryForEmployee(employeeId);
    }

    @PostMapping("/employees/{employeeId}/salaries")
    public ResponseEntity<SalaryResponseDTO> createSalary(
            @PathVariable Long employeeId,
            @Valid @RequestBody SalaryRequestDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(salaryService.createSalary(employeeId, request));
    }

    @PutMapping("/salaries/{salaryId}")
    public SalaryResponseDTO updateSalary(
            @PathVariable Long salaryId,
            @Valid @RequestBody SalaryRequestDTO request) {
        return salaryService.updateSalary(salaryId, request);
    }

    @DeleteMapping("/salaries/{salaryId}")
    public ResponseEntity<Void> deleteSalary(@PathVariable Long salaryId) {
        salaryService.deleteSalary(salaryId);
        return ResponseEntity.noContent().build();
    }
}
