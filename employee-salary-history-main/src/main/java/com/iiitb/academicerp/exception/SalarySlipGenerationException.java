package com.iiitb.academicerp.exception;

/** Thrown when the PDF library fails unexpectedly. Mapped to HTTP 500 with a clean message. */
public class SalarySlipGenerationException extends RuntimeException {
    public SalarySlipGenerationException(String message, Throwable cause) {
        super(message, cause);
    }
}
