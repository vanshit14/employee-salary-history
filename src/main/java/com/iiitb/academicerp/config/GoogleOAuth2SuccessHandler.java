package com.iiitb.academicerp.config;

import com.iiitb.academicerp.repository.EmployeeRepository;
import com.iiitb.academicerp.service.JwtService;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.Duration;

@Component
public class GoogleOAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final EmployeeRepository employeeRepository;
    private final JwtService jwtService;

    @Value("${app.jwt.expiration}")
    private long jwtExpiration;

    public GoogleOAuth2SuccessHandler(
            EmployeeRepository employeeRepository,
            JwtService jwtService) {
        this.employeeRepository = employeeRepository;
        this.jwtService = jwtService;
    }

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication) throws IOException, ServletException {

        OAuth2User googleUser = (OAuth2User) authentication.getPrincipal();

        String email = googleUser.getAttribute("email");
        Boolean emailVerified = googleUser.getAttribute("email_verified");

        // Only accept verified Google email addresses
        if (email == null || !Boolean.TRUE.equals(emailVerified)) {
            discardSession(request);
            response.sendRedirect("http://localhost:5173/login?error=unverified");
            return;
        }

        // Must belong to an employee
        if (employeeRepository.findByEmail(email).isEmpty()) {
            discardSession(request);
            response.sendRedirect("http://localhost:5173/login?error=unauthorized");
            return;
        }

        String token = jwtService.generateToken(email);

        ResponseCookie cookie = ResponseCookie.from("ERP_AUTH", token)
                .httpOnly(true)
                .secure(false) // Local development only; use true with HTTPS in production
                .path("/")
                .sameSite("Lax")
                .maxAge(Duration.ofMillis(jwtExpiration))
                .build();

        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());

        // From here on, only the JWT cookie identifies the user
        discardSession(request);

        response.sendRedirect("http://localhost:5173/oauth2/callback");
    }

    private void discardSession(HttpServletRequest request) {
        SecurityContextHolder.clearContext();
        var session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
    }
}