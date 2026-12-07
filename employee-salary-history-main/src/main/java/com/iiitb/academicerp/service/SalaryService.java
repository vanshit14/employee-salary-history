
package com.iiitb.academicerp.service;

import com.iiitb.academicerp.dto.SalaryResponseDTO;
import com.iiitb.academicerp.entity.Employee;
import com.iiitb.academicerp.entity.EmployeeSalary;
import com.iiitb.academicerp.repository.EmployeeSalaryRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class SalaryService {

    private final EmployeeService employeeService;
    private final EmployeeSalaryRepository salaryRepository;

    public SalaryService(
            EmployeeService employeeService,
            EmployeeSalaryRepository salaryRepository) {

        this.employeeService = employeeService;
        this.salaryRepository = salaryRepository;
    }

    // Get complete salary history
    @Transactional(readOnly = true)
    public List<SalaryResponseDTO> getSalaryHistoryDTO(String email) {

        Employee employee =
                employeeService.getEmployeeByEmail(email);

        List<EmployeeSalary> history =
                salaryRepository
                        .findByEmployee_IdOrderBySalaryYearDescSalaryMonthDesc(
                                employee.getId()
                        );

        return history.stream()
                .map(this::convertToDTO)
                .toList();
    }

    // Get latest salary
    @Transactional(readOnly = true)
    public SalaryResponseDTO getCurrentSalaryDTO(String email) {

        List<SalaryResponseDTO> history =
                getSalaryHistoryDTO(email);

        if (history.isEmpty()) {
            throw new RuntimeException("No salary records found");
        }

        return history.get(0);
    }

    // Get salary for a particular month
    @Transactional(readOnly = true)
    public SalaryResponseDTO getSalaryForMonthDTO(
            String email, Integer month, Integer year) {

        // Validate month
        if (month == null || month < 1 || month > 12) {
            throw new IllegalArgumentException("Invalid month. Month must be between 1 and 12.");
        }

        // Validate year
        if (year == null || year < 2000) {
            throw new IllegalArgumentException("Invalid year.");
        }

        Employee employee = employeeService.getEmployeeByEmail(email);

        EmployeeSalary salary = salaryRepository
                .findByEmployee_IdAndSalaryMonthAndSalaryYear(
                        employee.getId(), month, year
                )
                .orElseThrow(() ->
                        new RuntimeException("Salary record not found for selected month")
                );

        return convertToDTO(salary);
    }

    // Convert Entity to DTO
    private SalaryResponseDTO convertToDTO(EmployeeSalary salary) {

        return new SalaryResponseDTO(
                salary.getId(),
                salary.getEmployee().getEmployeeCode(),
                salary.getEmployee().getName(),
                salary.getSalaryMonth(),
                salary.getSalaryYear(),
                salary.getBasicSalary(),
                salary.getAllowances(),
                salary.getDeductions(),
                salary.getNetSalary(),
                salary.getDisbursementDate()
        );
    }
}
