
package com.iiitb.academicerp.service;

import com.iiitb.academicerp.dto.SalaryResponseDTO;
import com.iiitb.academicerp.exception.SalarySlipGenerationException;

import com.lowagie.text.Document;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.pdf.PdfWriter;

import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;

@Service
public class SalarySlipService {

    private final SalaryService salaryService;

    public SalarySlipService(SalaryService salaryService) {
        this.salaryService = salaryService;
    }

    public byte[] generateSalarySlip(
            String email,
            Integer month,
            Integer year) {

        // Throws InvalidRequestException (400) / ResourceNotFoundException (404) before any PDF work.
        SalaryResponseDTO salary = salaryService.getSalaryForMonthDTO(
                email, month, year
        );

        try (ByteArrayOutputStream outputStream =
                     new ByteArrayOutputStream()) {

            Document document = new Document();

            PdfWriter.getInstance(document, outputStream);

            document.open();

            Font titleFont = FontFactory.getFont(
                    FontFactory.HELVETICA_BOLD, 20
            );

            Font headingFont = FontFactory.getFont(
                    FontFactory.HELVETICA_BOLD, 12
            );

            document.add(new Paragraph(
                    "ACADEMIC ERP - SALARY SLIP", titleFont
            ));

            document.add(new Paragraph(" "));

            document.add(new Paragraph(
                    "Employee Details", headingFont
            ));

            document.add(new Paragraph(
                    "Employee Code: " + salary.employeeCode()
            ));

            document.add(new Paragraph(
                    "Employee Name: " + salary.employeeName()
            ));

            document.add(new Paragraph(
                    "Salary Month: " + salary.salaryMonth()
                            + "/" + salary.salaryYear()
            ));

            document.add(new Paragraph(" "));

            document.add(new Paragraph(
                    "Salary Breakdown", headingFont
            ));

            document.add(new Paragraph(
                    "Basic Salary: " + salary.basicSalary()
            ));

            document.add(new Paragraph(
                    "Allowances: " + salary.allowances()
            ));

            document.add(new Paragraph(
                    "Deductions: " + salary.deductions()
            ));

            document.add(new Paragraph(" "));

            document.add(new Paragraph(
                    "Net Salary: " + salary.netSalary(),
                    headingFont
            ));

            document.add(new Paragraph(
                    "Payment Date: "
                            + salary.disbursementDate()
            ));

            if (salary.description() != null) {
                document.add(new Paragraph(
                        "Remarks: " + salary.description()
                ));
            }

            document.close();

            return outputStream.toByteArray();

        } catch (Exception exception) {
            throw new SalarySlipGenerationException(
                    "Unable to generate salary slip", exception
            );
        }
    }
}
