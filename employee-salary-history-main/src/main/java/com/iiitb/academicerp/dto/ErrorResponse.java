package com.iiitb.academicerp.dto;

import java.time.LocalDateTime;
import java.util.Map;

/** Uniform JSON body returned for every handled error. */
public record ErrorResponse(
        LocalDateTime timestamp,
        int status,
        String error,
        String message,
        String path,
        Map<String, String> fieldErrors
) {
}
