package com.warehouse.notification.service.impl;

import java.util.List;

import org.springframework.stereotype.Service;

import com.warehouse.notification.entity.Notification;
import com.warehouse.notification.repository.NotificationRepository;
import com.warehouse.notification.service.NotificationService;
import com.warehouse.notification.exception.ResourceNotFoundException;

@Service
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository repository;

    public NotificationServiceImpl(NotificationRepository repository) {
        this.repository = repository;
    }

    @Override
    public Notification send(Notification notification) {
        return repository.save(notification);
    }

    @Override
    public List<Notification> getAll() {
        return repository.findAll();
    }

    @Override
    public List<Notification> getByRole(String role) {
        return repository.findByRole(role);
    }

    @Override
    public Notification getById(String id) {
        return repository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Notification not found with id: " + id));
    }

    @Override
    public Notification markAsRead(String id) {

        Notification notification = getById(id);
        notification.setRead(true);

        return repository.save(notification);
    }

    @Override
    public void delete(String id) {

        Notification notification = getById(id);
        repository.delete(notification);
    }
}
