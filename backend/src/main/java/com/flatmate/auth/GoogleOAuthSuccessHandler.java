
package com.flatmate.auth;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Component
@RequiredArgsConstructor
public class GoogleOAuthSuccessHandler implements AuthenticationSuccessHandler {

    private final AuthService authService;
    private final OAuthLoginTicketService ticketService;

    @Value("${app.oauth2.redirect-url:http://localhost:5173/oauth/callback}")
    private String redirectUrl;

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication
    ) throws IOException, ServletException {

        try {
            OAuth2User googleUser = (OAuth2User) authentication.getPrincipal();

            String email = googleUser.getAttribute("email");
            Boolean emailVerified = googleUser.getAttribute("email_verified");

            if (email == null || !Boolean.TRUE.equals(emailVerified)) {
                response.sendRedirect(redirectUrl + "?error=google_email_not_verified");
                return;
            }

            AuthResponse authResponse = authService.loginWithGoogle(email);

            String ticket = ticketService.create(authResponse);

            response.sendRedirect(
                    redirectUrl + "?ticket=" +
                    URLEncoder.encode(ticket, StandardCharsets.UTF_8)
            );

        } catch (Exception exception) {
            response.sendRedirect(redirectUrl + "?error=google_login_failed");
        }
    }
}
