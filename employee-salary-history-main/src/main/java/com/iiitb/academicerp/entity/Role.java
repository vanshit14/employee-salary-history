package com.iiitb.academicerp.entity;

/**
 * Application roles used for RBAC.
 * Stored as text in employees.role and exposed to Spring Security as ROLE_ADMIN / ROLE_USER.
 */
public enum Role {
    ADMIN,
    USER
}
