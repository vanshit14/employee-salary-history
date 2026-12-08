package com.iiitb.academicerp.repository;

import com.iiitb.academicerp.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DepartmentRepository extends JpaRepository<Department, Long> {
}
