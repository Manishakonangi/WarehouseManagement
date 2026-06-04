package com.warehouse.auth.service;

import com.warehouse.auth.dto.*;
import java.util.List;

public interface AuthService {

    String signup(SignupRequest request);

    AuthResponse login(LoginRequest request);

    
    List<UserResponse> getAllUsers();

    UserResponse getUserById(Long id);

    String updateUser(Long id, SignupRequest request);

    String deleteUser(Long id);
}
