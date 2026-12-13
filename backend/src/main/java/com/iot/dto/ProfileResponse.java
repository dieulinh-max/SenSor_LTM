package com.iot.dto;

public class ProfileResponse {
    private final String name;
    private final String email;

    public ProfileResponse(String name, String email) {
        this.name = name;
        this.email = email;
    }

    public String getName() { return name; }
    public String getEmail() { return email; }
}
