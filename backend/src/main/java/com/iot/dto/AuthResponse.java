package com.iot.dto;

public class AuthResponse {
    private final String message;
    private final String token;
    private final Integer id;
    private final String name;
    private final String email;

    public AuthResponse(String message, String token, Integer id, String name, String email) {
        this.message = message;
        this.token = token;
        this.id = id;
        this.name = name;
        this.email = email;
    }

    public String getMessage() { return message; }
    public String getToken() { return token; }
    public Integer getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
}
