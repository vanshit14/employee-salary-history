package com.iiitb.academicerp.config;

import com.iiitb.academicerp.entity.Employee;
import com.iiitb.academicerp.repository.EmployeeRepository;
import com.iiitb.academicerp.service.JwtService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;
import java.util.Optional;

@Component
public class OAuth2AuthenticationSuccessHandler implements AuthenticationSuccessHandler {

    private final EmployeeRepository employeeRepository;
    private final JwtService jwtService;
    private final String redirectUri;

    public OAuth2AuthenticationSuccessHandler(
            EmployeeRepository employeeRepository,
            JwtService jwtService,
            @Value("${app.oauth2.redirect-uri}") String redirectUri) {
        this.employeeRepository = employeeRepository;
        this.jwtService = jwtService;
        this.redirectUri = redirectUri;
    }

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication) throws IOException, ServletException {

        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        String email = oAuth2User != null ? oAuth2User.getAttribute("email") : null;

        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }

        if (email == null || email.isBlank()) {
            String errorUrl = UriComponentsBuilder.fromUriString(redirectUri)
                    .queryParam("error", "missing_email")
                    .build()
                    .toUriString();
            response.sendRedirect(errorUrl);
            return;
        }

        Optional<Employee> employeeOpt = employeeRepository.findByEmail(email);
        if (employeeOpt.isEmpty()) {
            String errorUrl = UriComponentsBuilder.fromUriString(redirectUri)
                    .queryParam("error", "employee_not_found")
                    .queryParam("email", email)
                    .build()
                    .toUriString();
            response.sendRedirect(errorUrl);
            return;
        }

        Employee employee = employeeOpt.get();
        String token = jwtService.generateToken(employee.getEmail());

        String targetUrl = UriComponentsBuilder.fromUriString(redirectUri)
                .fragment("token=" + token)
                .build()
                .toUriString();

        response.sendRedirect(targetUrl);
    }
}
