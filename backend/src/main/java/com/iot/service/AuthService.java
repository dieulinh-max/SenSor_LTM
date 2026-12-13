package com.iot.service;

import com.iot.dto.AuthResponse;
import com.iot.dto.LoginRequest;
import com.iot.dto.RegisterRequest;
import com.iot.entity.User;
import com.iot.repository.UserRepository;
import com.iot.util.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.regex.Pattern;

@Service
public class AuthService {
    private static final Pattern EMAIL_FORMAT = Pattern.compile(
            "[^\\s@]+@[^\\s@.]+(?:\\.[^\\s@.]+)+");
    private static final String INVALID_CREDENTIALS = "Email hoặc mật khẩu không đúng.";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String name = request.getName() == null ? "" : request.getName().strip();
        String email = normalizeEmail(request.getEmail());
        String password = request.getPassword();

        if (name.isEmpty() || name.length() > 255) {
            throw new IllegalArgumentException("Tên phải có từ 1 đến 255 ký tự.");
        }
        if (email.length() > 255 || !EMAIL_FORMAT.matcher(email).matches()) {
            throw new IllegalArgumentException("Vui lòng nhập email hợp lệ.");
        }
        if (password == null || password.isBlank() || password.length() < 6) {
            throw new IllegalArgumentException("Mật khẩu phải có ít nhất 6 ký tự.");
        }
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("Email đã được đăng ký.");
        }

        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));

        User saved = userRepository.save(user);
        return createResponse("Đăng ký thành công.", saved);
    }

    public AuthResponse login(LoginRequest request) {
        String email = normalizeEmail(request.getEmail());
        String password = request.getPassword();

        if (email.isEmpty() || password == null || password.isBlank()) {
            throw new IllegalArgumentException("Vui lòng nhập email và mật khẩu.");
        }

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalArgumentException(INVALID_CREDENTIALS));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new IllegalArgumentException(INVALID_CREDENTIALS);
        }

        return createResponse("Đăng nhập thành công.", user);
    }

    private static String normalizeEmail(String email) {
        return email == null ? "" : email.strip().toLowerCase(Locale.ROOT);
    }

    private AuthResponse createResponse(String message, User user) {
        String token = jwtUtil.generateToken(user.getEmail());
        return new AuthResponse(message, token, user.getId(), user.getName(), user.getEmail());
    }
}
