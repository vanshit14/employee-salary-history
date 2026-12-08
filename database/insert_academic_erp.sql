-- =====================================================================
-- insert_academic_erp.sql
-- Step 3 of 3: sample data. Run after alter_academic_erp.sql.
--
-- RBAC: use two DIFFERENT Google accounts for the demo.
--   * ADMIN  -> employee EMP1000 (replace the e-mail with your admin Gmail)
--   * USER   -> employee EMP1001 (vanshit3137@gmail.com)
-- The e-mail must match the Google account exactly, otherwise login
-- fails with "employee_not_found".
-- =====================================================================

USE academic_erp;

INSERT INTO departments (department_id, name, capacity) VALUES
    (1, 'Computer Science', 40),
    (2, 'Administration',   15),
    (3, 'Accounts',         10);

INSERT INTO employees
    (employee_id, employee_code, first_name, last_name, email, title,
     photograph_path, department, joining_date, role)
VALUES
    (1, 'EMP1000', 'ERP',    'Admin', 'REPLACE_WITH_ADMIN_GMAIL@gmail.com', 'Payroll Administrator',
     NULL, 2, '2021-04-01', 'ADMIN'),
    (2, 'EMP1001', 'Vanshit', 'Shah', 'vanshit3137@gmail.com', 'Assistant Professor',
     NULL, 1, '2023-07-01', 'USER'),
    (3, 'EMP1002', 'Priya',   'Patel', 'priya@example.com',     'HR Executive',
     NULL, 2, '2024-01-15', 'USER'),
    (4, 'EMP1003', 'Amit',    'Verma', 'amit@example.com',      'Accounts Officer',
     NULL, 3, '2022-06-10', 'USER');

INSERT INTO employee_salary
    (employee_id, salary_month, salary_year, basic_salary, allowances, deductions,
     amount, payment_date, description)
VALUES
    -- EMP1001 Vanshit Shah
    (2,  9, 2026, 60000.00, 12000.00, 5000.00, 67000.00, '2026-09-30', 'Salary for September 2026'),
    (2, 10, 2026, 60000.00, 12000.00, 5000.00, 67000.00, '2026-10-30', 'Salary for October 2026'),
    (2, 11, 2026, 65000.00, 13000.00, 5000.00, 73000.00, '2026-11-30', 'Salary for November 2026 (revised basic)'),
    -- EMP1002 Priya Patel
    (3,  9, 2026, 40000.00,  8000.00, 3000.00, 45000.00, '2026-09-30', 'Salary for September 2026'),
    (3, 10, 2026, 40000.00,  8000.00, 3000.00, 45000.00, '2026-10-30', 'Salary for October 2026'),
    (3, 11, 2026, 42000.00,  8000.00, 3000.00, 47000.00, '2026-11-30', 'Salary for November 2026'),
    -- EMP1003 Amit Verma
    (4,  9, 2026, 50000.00, 10000.00, 4000.00, 56000.00, '2026-09-30', 'Salary for September 2026'),
    (4, 10, 2026, 50000.00, 10000.00, 4000.00, 56000.00, '2026-10-30', 'Salary for October 2026'),
    (4, 11, 2026, 52000.00, 11000.00, 4000.00, 59000.00, '2026-11-30', 'Salary for November 2026'),
    -- EMP1000 ERP Admin (admin is also an employee and has own salary)
    (1, 10, 2026, 55000.00, 10000.00, 4500.00, 60500.00, '2026-10-30', 'Salary for October 2026'),
    (1, 11, 2026, 55000.00, 10000.00, 4500.00, 60500.00, '2026-11-30', 'Salary for November 2026');
