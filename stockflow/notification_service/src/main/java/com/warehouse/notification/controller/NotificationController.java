package com.warehouse.notification.controller;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import com.warehouse.notification.entity.Notification;
import com.warehouse.notification.service.NotificationService;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin
public class NotificationController {

    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<?> send(@RequestBody Notification notification) {
        try {
      
            if (notification.getTimestamp() == null) {
                notification.setTimestamp(LocalDateTime.now());
            }
            Notification saved = service.send(notification);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                                 .body("Internal Server Error: " + e.getMessage());
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public List<Notification> getAll() {
        return service.getAll();
    }

    @PreAuthorize("hasAnyRole('ADMIN','SUPERVISOR','WORKER')")
    @GetMapping("/role/{role}")
    public List<Notification> getByRole(@PathVariable String role) {
        return service.getByRole(role);
    }

    @PreAuthorize("hasAnyRole('ADMIN','SUPERVISOR','WORKER')")
    @PutMapping("/{id}/read")
    public Notification markAsRead(@PathVariable String id) {
        return service.markAsRead(id);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public String deleteNotification(@PathVariable String id) {
        service.delete(id);
        return "Notification deleted successfully";
    }
}
