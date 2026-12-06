
package com.iiitb.academicerp.config;

import com.iiitb.academicerp.entity.Employee;
import com.iiitb.academicerp.repository.EmployeeRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class DataInitializer implements CommandLineRunner {

    private final EmployeeRepository employeeRepository;

    public DataInitializer(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @Override
    public void run(String... args) {

        if (!employeeRepository.existsByEmployeeCode("EMP1001")) {
            Employee employee = new Employee();
            employee.setEmployeeCode("EMP1001");
            employee.setName("Vanshit Shah");
            employee.setEmail("vanshit3137@gmail.com");
            employee.setDepartment("Computer Science");
            employee.setDesignation("Assistant Professor");
            employee.setJoiningDate(LocalDate.of(2023, 7, 1));

            employeeRepository.save(employee);
        }

        if (!employeeRepository.existsByEmployeeCode("EMP1002")) {
            Employee employee = new Employee();
            employee.setEmployeeCode("EMP1002");
            employee.setName("Priya Patel");
            employee.setEmail("priya@gmail.com");
            employee.setDepartment("Administration");
            employee.setDesignation("HR Executive");
            employee.setJoiningDate(LocalDate.of(2024, 1, 15));

            employeeRepository.save(employee);
        }

        if (!employeeRepository.existsByEmployeeCode("EMP1003")) {
            Employee employee = new Employee();
            employee.setEmployeeCode("EMP1003");
            employee.setName("Amit Verma");
            employee.setEmail("amit@gmail.com");
            employee.setDepartment("Accounts");
            employee.setDesignation("Accounts Officer");
            employee.setJoiningDate(LocalDate.of(2022, 6, 10));

            employeeRepository.save(employee);
        }
    }
}
