package com.warehouse.auth.service.impl;

import com.warehouse.auth.dto.*;
import com.warehouse.auth.entity.*;
import com.warehouse.auth.exception.*;
import com.warehouse.auth.repository.UserRepository;
import com.warehouse.auth.security.JwtUtil;
import com.warehouse.auth.service.AuthService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository repo;
    private final PasswordEncoder encoder;
    private final JwtUtil jwtUtil;

    public AuthServiceImpl(UserRepository repo,
                           PasswordEncoder encoder,
                           JwtUtil jwtUtil) {
        this.repo = repo;
        this.encoder = encoder;
        this.jwtUtil = jwtUtil;
    }

   
    @Override
    public String signup(SignupRequest req) {

        // Check email exists
        if (repo.findByEmail(req.getEmail()).isPresent()) {
            throw new EmailAlreadyExistsException("Email already exists");
        }

        User user = new User(
                req.getName(),
                req.getEmail(),
                encoder.encode(req.getPassword()),
                Role.valueOf(req.getRole().toUpperCase())
        );

        repo.save(user);

        return "User Registered Successfully";
    }

    
    @Override
    public AuthResponse login(LoginRequest req) {

        User user = repo.findByEmail(req.getEmail())
                .orElseThrow(() ->
                        new InvalidCredentialsException("Invalid Email or Password"));

        if (!encoder.matches(req.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid Email or Password");
        }

        String token = jwtUtil.generateToken(
                user.getEmail(),
                user.getRole().name()
        );

        return new AuthResponse(token);
    }

    
    @Override
    public List<UserResponse> getAllUsers() {

        return repo.findAll()
                .stream()
                .map(user -> new UserResponse(
                        user.getId(),
                        user.getName(),
                        user.getEmail(),
                        user.getRole().name()
                ))
                .toList();
    }

    @Override
    public UserResponse getUserById(Long id) {

        User user = repo.findById(id)
                .orElseThrow(() ->
                        new UserNotFoundException("User not found with id: " + id));

        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole().name()
        );
    }

   
    @Override
    public String updateUser(Long id, SignupRequest req) {

        User user = repo.findById(id)
                .orElseThrow(() ->
                        new UserNotFoundException("User not found with id: " + id));

        user.setName(req.getName());
        user.setEmail(req.getEmail());
        user.setRole(Role.valueOf(req.getRole().toUpperCase()));

        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            user.setPassword(encoder.encode(req.getPassword()));
        }

        repo.save(user);

        return "User Updated Successfully";
    }

  
    @Override
    public String deleteUser(Long id) {

        User user = repo.findById(id)
                .orElseThrow(() ->
                        new UserNotFoundException("User not found with id: " + id));

        repo.delete(user);

        return "User Deleted Successfully";
    }
}
