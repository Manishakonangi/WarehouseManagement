package com.warehouse.audit.repository;

import com.warehouse.audit.entity.Audit;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface AuditRepository extends MongoRepository<Audit, String> {

    
    List<Audit> findByOrderId(String orderId);
}
