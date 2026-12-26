package com.phoneaccessories.backend.service;

import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

@Service
public class EmailService {

    private static final String SCRIPT_URL =
        "https://script.google.com/macros/s/AKfycbwehxuhrPW7ETBmMZkyPBPx5Xl0DJDJhpMJtnveDWfjbWSd3_e4SCiWbCW7eZhwBH15pA/exec";

    private final HttpClient httpClient = HttpClient.newBuilder()
        .followRedirects(HttpClient.Redirect.NORMAL)
        .build();

    public void sendPinEmail(String toEmail, String name, String shopName, String pin, String phone) {
        try {
            String message = "Hello " + (name != null ? name : "Customer")
                + (shopName != null && !shopName.isBlank() ? " (" + shopName + ")" : "")
                + ",\nYour account is ready.\nPhone: " + phone
                + "\nLogin PIN: " + pin;

            String subject = "Welcome to Mobile Accessory Hub - Your Login PIN";

            String json = String.format(
                "{\"to\":\"%s\",\"subject\":\"%s\",\"body\":\"%s\"}",
                escapeJson(toEmail),
                escapeJson(subject),
                escapeJson(message)
            );

            HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(SCRIPT_URL))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json))
                .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            System.out.println("Email sent via Google Script to " + toEmail + " (status " + response.statusCode() + "): " + response.body());
        } catch (Exception e) {
            System.err.println("Email failed for " + toEmail + ": " + e.getMessage());
        }
    }

    private String escapeJson(String text) {
        if (text == null) return "";
        return text.replace("\\", "\\\\")
                   .replace("\"", "\\\"")
                   .replace("\n", "\\n")
                   .replace("\r", "\\r");
    }
}