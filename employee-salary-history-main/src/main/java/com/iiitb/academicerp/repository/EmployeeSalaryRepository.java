package com.iiitb.academicerp.repository;

import com.iiitb.academicerp.entity.EmployeeSalary;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EmployeeSalaryRepository extends JpaRepository<EmployeeSalary, Long> {

    List<EmployeeSalary> findByEmployee_EmployeeIdOrderBySalaryYearDescSalaryMonthDesc(Long employeeId);

    Optional<EmployeeSalary> findByEmployee_EmployeeIdAndSalaryMonthAndSalaryYear(
            Long employeeId,
            Integer salaryMonth,
            Integer salaryYear
    );
}
