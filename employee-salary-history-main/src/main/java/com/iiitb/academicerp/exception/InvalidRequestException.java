package com.iiitb.academicerp.exception;

/** Thrown when input fails a business validation rule. Mapped to HTTP 400. */
public class InvalidRequestException extends RuntimeException {
    public InvalidRequestException(String message) {
        super(message);
    }
}
