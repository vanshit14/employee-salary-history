
package com.iiitb.academicerp.controller;

import com.iiitb.academicerp.dto.SalaryResponseDTO;
import com.iiitb.academicerp.service.SalaryService;
import com.iiitb.academicerp.service.SalarySlipService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employee/salary")
public class SalaryController {

    private final SalaryService salaryService;
    private final SalarySlipService salarySlipService;
    public SalaryController(
            SalaryService salaryService,
            SalarySlipService salarySlipService) {

        this.salaryService = salaryService;
        this.salarySlipService = salarySlipService;
    }

    // Get current salary
    @GetMapping
    public SalaryResponseDTO getCurrentSalary(
            Authentication authentication) {

        String email = authentication.getName();

        return salaryService.getCurrentSalaryDTO(email);
    }

    // Get complete salary history
    @GetMapping("/history")
    public List<SalaryResponseDTO> getSalaryHistory(
            Authentication authentication) {

        String email = authentication.getName();

        return salaryService.getSalaryHistoryDTO(email);
    }

    // Get salary for a particular month
    @GetMapping("/{month}/{year}")
    public SalaryResponseDTO getSalaryForMonth(
            Authentication authentication,
            @PathVariable Integer month,
            @PathVariable Integer year) {

        String email = authentication.getName();

        return salaryService.getSalaryForMonthDTO(
                email, month, year
        );
    }


    @GetMapping("/{month}/{year}/slip")
    public ResponseEntity<byte[]> downloadSalarySlip(
            Authentication authentication,
            @PathVariable Integer month,
            @PathVariable Integer year) {

        byte[] pdf = salarySlipService.generateSalarySlip(
                authentication.getName(),
                month,
                year
        );

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=salary-slip-"
                                + month + "-" + year + ".pdf"
                )
                .body(pdf);
    }

}
