package com.iiitb.academicerp.service;

import com.iiitb.academicerp.dto.EmployeeProfileResponse;
import com.iiitb.academicerp.dto.EmployeeSummaryDTO;
import com.iiitb.academicerp.entity.Employee;
import com.iiitb.academicerp.exception.ResourceNotFoundException;
import com.iiitb.academicerp.repository.EmployeeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;

    public EmployeeService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @Transactional(readOnly = true)
    public Employee getEmployeeByEmail(String email) {
        return employeeRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("No employee is registered with email " + email));
    }

    @Transactional(readOnly = true)
    public Employee getEmployeeById(Long employeeId) {
        return employeeRepository.findById(employeeId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Employee with id " + employeeId + " was not found"));
    }

    @Transactional(readOnly = true)
    public EmployeeProfileResponse getProfile(String email) {
        Employee employee = getEmployeeByEmail(email);
        return new EmployeeProfileResponse(
                employee.getEmployeeCode(),
                employee.getFullName(),
                employee.getEmail(),
                employee.getRole().name()
        );
    }

    /** Admin only: list every employee. */
    @Transactional(readOnly = true)
    public List<EmployeeSummaryDTO> getAllEmployees() {
        return employeeRepository.findAllByOrderByEmployeeCodeAsc()
                .stream()
                .map(employee -> new EmployeeSummaryDTO(
                        employee.getEmployeeId(),
                        employee.getEmployeeCode(),
                        employee.getFullName(),
                        employee.getEmail(),
                        employee.getTitle(),
                        employee.getDepartment() != null ? employee.getDepartment().getName() : null,
                        employee.getRole().name()
                ))
                .toList();
    }
}
