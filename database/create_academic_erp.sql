-- =====================================================================
-- create_academic_erp.sql
-- Academic ERP - Employee Salary History (use case)
-- Step 1 of 3: create the database and tables.
-- Only primary keys, NOT NULL and column defaults are defined here.
-- Foreign keys, unique keys and CHECK constraints are added in
-- alter_academic_erp.sql so that tables can be created in any order.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS academic_erp
    DEFAULT CHARACTER SET utf8mb4
    DEFAULT COLLATE utf8mb4_unicode_ci;

USE academic_erp;

-- Re-runnable: drop children before parents
DROP TABLE IF EXISTS employee_salary;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

-- ---------------------------------------------------------------------
-- departments  (Academic-ERP: Departments)
-- ---------------------------------------------------------------------
CREATE TABLE departments (
    department_id   BIGINT          NOT NULL AUTO_INCREMENT,
    name            VARCHAR(100)    NOT NULL,
    capacity        INT             NULL,
    CONSTRAINT pk_departments PRIMARY KEY (department_id)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- employees  (Academic-ERP: Employees)
-- employee_code, joining_date and role are added for this use case.
-- role drives RBAC: ADMIN or USER.
-- ---------------------------------------------------------------------
CREATE TABLE employees (
    employee_id     BIGINT          NOT NULL AUTO_INCREMENT,
    employee_code   VARCHAR(20)     NOT NULL,
    first_name      VARCHAR(50)     NOT NULL,
    last_name       VARCHAR(50)     NULL,
    email           VARCHAR(100)    NOT NULL,
    title           VARCHAR(100)    NULL,
    photograph_path VARCHAR(255)    NULL,
    department      BIGINT          NULL,
    joining_date    DATE            NULL,
    role            VARCHAR(20)     NOT NULL DEFAULT 'USER',
    CONSTRAINT pk_employees PRIMARY KEY (employee_id)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- employee_salary  (Academic-ERP: Employee_Salary)
-- payment_date, amount, description come from the reference schema;
-- amount = net salary paid = basic_salary + allowances - deductions.
-- ---------------------------------------------------------------------
CREATE TABLE employee_salary (
    id              BIGINT          NOT NULL AUTO_INCREMENT,
    employee_id     BIGINT          NOT NULL,
    payment_date    DATE            NOT NULL,
    amount          DECIMAL(12,2)   NOT NULL,
    description     VARCHAR(255)    NULL,
    salary_month    INT             NOT NULL,
    salary_year     INT             NOT NULL,
    basic_salary    DECIMAL(12,2)   NOT NULL,
    allowances      DECIMAL(12,2)   NOT NULL DEFAULT 0.00,
    deductions      DECIMAL(12,2)   NOT NULL DEFAULT 0.00,
    CONSTRAINT pk_employee_salary PRIMARY KEY (id)
) ENGINE = InnoDB;
