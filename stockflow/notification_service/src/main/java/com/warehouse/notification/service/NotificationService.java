package com.warehouse.notification.service;

import java.util.List;
import com.warehouse.notification.entity.Notification;

public interface NotificationService {

    Notification send(Notification notification);

    List<Notification> getAll();

    List<Notification> getByRole(String role);

    Notification getById(String id);

    Notification markAsRead(String id);

    void delete(String id);
}
