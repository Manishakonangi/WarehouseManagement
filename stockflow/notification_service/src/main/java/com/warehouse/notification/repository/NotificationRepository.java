package com.warehouse.notification.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import com.warehouse.notification.entity.Notification;
import java.util.List;

public interface NotificationRepository 
        extends MongoRepository<Notification, String> {

    List<Notification> findByRole(String role);
    List<Notification> findByReadFalse();
}
