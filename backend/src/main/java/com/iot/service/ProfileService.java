package com.iot.service;

import com.iot.dto.ProfileResponse;
import com.iot.entity.User;
import com.iot.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class ProfileService {
    private final UserRepository userRepository;

    public ProfileService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public ProfileResponse getProfile(String email) {
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Thiếu email của người dùng.");
        }

        User user = userRepository.findByEmailIgnoreCase(email.strip())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng."));

        return new ProfileResponse(user.getName(), user.getEmail());
    }
}
