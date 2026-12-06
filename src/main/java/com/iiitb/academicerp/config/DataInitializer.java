
package com.iiitb.academicerp.config;

import com.iiitb.academicerp.entity.Employee;
import com.iiitb.academicerp.repository.EmployeeRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initializePasswords(
            EmployeeRepository employeeRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {

            employeeRepository.findByEmail("rahul@example.com")
                    .ifPresent(employee -> {
                        employee.setPassword(
                                passwordEncoder.encode("Rahul@123")
                        );
                        employeeRepository.save(employee);
                    });

            employeeRepository.findByEmail("priya@example.com")
                    .ifPresent(employee -> {
                        employee.setPassword(
                                passwordEncoder.encode("Priya@123")
                        );
                        employeeRepository.save(employee);
                    });

            employeeRepository.findByEmail("amit@example.com")
                    .ifPresent(employee -> {
                        employee.setPassword(
                                passwordEncoder.encode("Amit@123")
                        );
                        employeeRepository.save(employee);
                    });
        };
    }
}
