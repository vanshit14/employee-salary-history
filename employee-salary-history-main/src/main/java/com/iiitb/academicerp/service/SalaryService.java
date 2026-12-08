package com.iiitb.academicerp.service;

import com.iiitb.academicerp.dto.SalaryRequestDTO;
import com.iiitb.academicerp.dto.SalaryResponseDTO;
import com.iiitb.academicerp.entity.Employee;
import com.iiitb.academicerp.entity.EmployeeSalary;
import com.iiitb.academicerp.exception.DuplicateResourceException;
import com.iiitb.academicerp.exception.InvalidRequestException;
import com.iiitb.academicerp.exception.ResourceNotFoundException;
import com.iiitb.academicerp.repository.EmployeeSalaryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.YearMonth;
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

    // ---------------------------------------------------------------
    // Normal User (own records only - employee is taken from the JWT)
    // ---------------------------------------------------------------

    @Transactional(readOnly = true)
    public List<SalaryResponseDTO> getSalaryHistoryDTO(String email) {
        Employee employee = employeeService.getEmployeeByEmail(email);
        return getHistoryForEmployee(employee.getEmployeeId());
    }

    @Transactional(readOnly = true)
    public SalaryResponseDTO getCurrentSalaryDTO(String email) {
        List<SalaryResponseDTO> history = getSalaryHistoryDTO(email);
        if (history.isEmpty()) {
            throw new ResourceNotFoundException("No salary records found for your account");
        }
        return history.get(0);
    }

    @Transactional(readOnly = true)
    public SalaryResponseDTO getSalaryForMonthDTO(String email, Integer month, Integer year) {
        validatePeriod(month, year);
        Employee employee = employeeService.getEmployeeByEmail(email);

        EmployeeSalary salary = salaryRepository
                .findByEmployee_EmployeeIdAndSalaryMonthAndSalaryYear(employee.getEmployeeId(), month, year)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No salary record found for " + month + "/" + year));

        return convertToDTO(salary);
    }

    // ---------------------------------------------------------------
    // Admin (any employee)
    // ---------------------------------------------------------------

    @Transactional(readOnly = true)
    public List<SalaryResponseDTO> getSalaryHistoryForEmployee(Long employeeId) {
        employeeService.getEmployeeById(employeeId); // 404 if the employee does not exist
        return getHistoryForEmployee(employeeId);
    }

    @Transactional
    public SalaryResponseDTO createSalary(Long employeeId, SalaryRequestDTO request) {
        Employee employee = employeeService.getEmployeeById(employeeId);
        validateRequest(request);

        salaryRepository
                .findByEmployee_EmployeeIdAndSalaryMonthAndSalaryYear(
                        employeeId, request.salaryMonth(), request.salaryYear())
                .ifPresent(existing -> {
                    throw new DuplicateResourceException(
                            "A salary record already exists for " + employee.getEmployeeCode()
                                    + " for " + request.salaryMonth() + "/" + request.salaryYear());
                });

        EmployeeSalary salary = new EmployeeSalary();
        salary.setEmployee(employee);
        applyRequest(salary, request);
        return convertToDTO(salaryRepository.save(salary));
    }

    @Transactional
    public SalaryResponseDTO updateSalary(Long salaryId, SalaryRequestDTO request) {
        EmployeeSalary salary = salaryRepository.findById(salaryId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Salary record with id " + salaryId + " was not found"));
        validateRequest(request);

        Long employeeId = salary.getEmployee().getEmployeeId();
        salaryRepository
                .findByEmployee_EmployeeIdAndSalaryMonthAndSalaryYear(
                        employeeId, request.salaryMonth(), request.salaryYear())
                .filter(other -> !other.getId().equals(salaryId))
                .ifPresent(other -> {
                    throw new DuplicateResourceException(
                            "Another salary record already exists for "
                                    + request.salaryMonth() + "/" + request.salaryYear());
                });

        applyRequest(salary, request);
        return convertToDTO(salaryRepository.save(salary));
    }

    @Transactional
    public void deleteSalary(Long salaryId) {
        EmployeeSalary salary = salaryRepository.findById(salaryId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Salary record with id " + salaryId + " was not found"));
        salaryRepository.delete(salary);
    }

    // ---------------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------------

    private List<SalaryResponseDTO> getHistoryForEmployee(Long employeeId) {
        return salaryRepository
                .findByEmployee_EmployeeIdOrderBySalaryYearDescSalaryMonthDesc(employeeId)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    private void validatePeriod(Integer month, Integer year) {
        if (month == null || month < 1 || month > 12) {
            throw new InvalidRequestException("Invalid month. Month must be between 1 and 12.");
        }
        if (year == null || year < 2000 || year > 2100) {
            throw new InvalidRequestException("Invalid year. Year must be between 2000 and 2100.");
        }
    }

    /** Business rules that bean validation annotations cannot express. */
    private void validateRequest(SalaryRequestDTO request) {
        validatePeriod(request.salaryMonth(), request.salaryYear());

        BigDecimal net = calculateNet(request);
        if (net.signum() < 0) {
            throw new InvalidRequestException(
                    "Deductions cannot be greater than basic salary plus allowances");
        }

        YearMonth period = YearMonth.of(request.salaryYear(), request.salaryMonth());
        if (request.paymentDate().isBefore(period.atDay(1))) {
            throw new InvalidRequestException(
                    "Payment date cannot be before the start of the salary month");
        }
    }

    private BigDecimal calculateNet(SalaryRequestDTO request) {
        BigDecimal allowances = request.allowances() != null ? request.allowances() : BigDecimal.ZERO;
        BigDecimal deductions = request.deductions() != null ? request.deductions() : BigDecimal.ZERO;
        return request.basicSalary().add(allowances).subtract(deductions);
    }

    private void applyRequest(EmployeeSalary salary, SalaryRequestDTO request) {
        salary.setSalaryMonth(request.salaryMonth());
        salary.setSalaryYear(request.salaryYear());
        salary.setBasicSalary(request.basicSalary());
        salary.setAllowances(request.allowances() != null ? request.allowances() : BigDecimal.ZERO);
        salary.setDeductions(request.deductions() != null ? request.deductions() : BigDecimal.ZERO);
        salary.setAmount(calculateNet(request));
        salary.setPaymentDate(request.paymentDate());
        salary.setDescription(
                request.description() == null || request.description().isBlank()
                        ? null
                        : request.description().trim());
    }

    private SalaryResponseDTO convertToDTO(EmployeeSalary salary) {
        return new SalaryResponseDTO(
                salary.getId(),
                salary.getEmployee().getEmployeeCode(),
                salary.getEmployee().getFullName(),
                salary.getSalaryMonth(),
                salary.getSalaryYear(),
                salary.getBasicSalary(),
                salary.getAllowances(),
                salary.getDeductions(),
                salary.getAmount(),
                salary.getPaymentDate(),
                salary.getDescription()
        );
    }
}
