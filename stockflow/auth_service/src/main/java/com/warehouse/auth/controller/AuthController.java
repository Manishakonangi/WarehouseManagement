package com.warehouse.auth.controller;

import com.warehouse.auth.dto.*;
import com.warehouse.auth.service.AuthService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;

@RestController
@RequestMapping("/auth")
@CrossOrigin("*")
public class AuthController {

    private final AuthService service;

    public AuthController(AuthService service) {
        this.service = service;
    }

   
    @PostMapping("/signup")
    public String signup(@RequestBody SignupRequest req) {
        return service.signup(req);
    }

  
    @PostMapping("/login")
    public AuthResponse login(@RequestBody LoginRequest req) {
        return service.login(req);
    }

   
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/users")
    public List<UserResponse> getAllUsers() {
        return service.getAllUsers();
    }

    
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/users/{id}")
    public UserResponse getUserById(@PathVariable Long id) {
        return service.getUserById(id);
    }


    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/users/{id}")
    public String updateUser(@PathVariable Long id,
                             @RequestBody SignupRequest req) {
        return service.updateUser(id, req);
    }

   
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/users/{id}")
    public String deleteUser(@PathVariable Long id) {
        return service.deleteUser(id);
    }
}
