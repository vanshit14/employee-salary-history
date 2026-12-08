package com.iiitb.academicerp.exception;

/** Thrown when a requested employee / salary record does not exist. Mapped to HTTP 404. */
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
