-- =====================================================================
-- alter_academic_erp.sql
-- Step 2 of 3: add unique keys, foreign keys, CHECK constraints and indexes.
-- Run after create_academic_erp.sql.
-- =====================================================================

USE academic_erp;

-- ---------------------------- departments ----------------------------
ALTER TABLE departments
    ADD CONSTRAINT uq_departments_name UNIQUE (name),
    ADD CONSTRAINT chk_departments_capacity CHECK (capacity IS NULL OR capacity >= 0);

-- ----------------------------- employees -----------------------------
ALTER TABLE employees
    ADD CONSTRAINT uq_employees_employee_code UNIQUE (employee_code),
    ADD CONSTRAINT uq_employees_email UNIQUE (email),
    ADD CONSTRAINT chk_employees_role CHECK (role IN ('ADMIN', 'USER')),
    ADD CONSTRAINT fk_employees_department
        FOREIGN KEY (department) REFERENCES departments (department_id)
        ON UPDATE CASCADE
        ON DELETE SET NULL;

-- -------------------------- employee_salary --------------------------
ALTER TABLE employee_salary
    ADD CONSTRAINT uq_employee_salary_period
        UNIQUE (employee_id, salary_month, salary_year),
    ADD CONSTRAINT chk_employee_salary_month CHECK (salary_month BETWEEN 1 AND 12),
    ADD CONSTRAINT chk_employee_salary_year CHECK (salary_year BETWEEN 2000 AND 2100),
    ADD CONSTRAINT chk_employee_salary_basic CHECK (basic_salary > 0),
    ADD CONSTRAINT chk_employee_salary_allowances CHECK (allowances >= 0),
    ADD CONSTRAINT chk_employee_salary_deductions CHECK (deductions >= 0),
    ADD CONSTRAINT chk_employee_salary_amount
        CHECK (amount = basic_salary + allowances - deductions AND amount >= 0),
    ADD CONSTRAINT fk_employee_salary_employee
        FOREIGN KEY (employee_id) REFERENCES employees (employee_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE;

-- Index used by "salary history, newest first"
CREATE INDEX idx_employee_salary_history
    ON employee_salary (employee_id, salary_year, salary_month);
