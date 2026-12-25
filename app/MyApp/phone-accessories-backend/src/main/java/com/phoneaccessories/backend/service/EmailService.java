package com.phoneaccessories.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class EmailService {

    @Value("${BREVO_API_KEY:}")
    private String brevoApiKey;

    @Value("${MAIL_USERNAME:mobileaccessoryhub15@gmail.com}")
    private String senderEmail;

    private final RestTemplate restTemplate = new RestTemplate();

    public void sendPinEmail(String toEmail, String name, String shopName, String pin, String phone) {
        if (brevoApiKey == null || brevoApiKey.isBlank()) {
            System.err.println("Email failed for " + toEmail + ": BREVO_API_KEY is missing");
            return;
        }

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("api-key", brevoApiKey.trim());

            String message = "Hello " + (name != null ? name : "Customer")
                + (shopName != null && !shopName.isBlank() ? " (" + shopName + ")" : "")
                + ",\nYour account is ready.\nPhone: " + phone
                + "\nLogin PIN: " + pin;

            Map<String, Object> body = Map.of(
                "sender", Map.of("name", "Mobile Accessory Hub", "email", senderEmail),
                "to", List.of(Map.of("email", toEmail)),
                "subject", "Welcome to Mobile Accessory Hub - Your Login PIN",
                "textContent", message
            );

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(
                "https://api.brevo.com/v3/smtp/email",
                request,
                String.class
            );

            System.out.println("Email sent successfully to " + toEmail + " (status " + response.getStatusCode() + ")");
        } catch (Exception e) {
            System.err.println("Email failed for " + toEmail + ": " + e.getMessage());
        }
    }
}

