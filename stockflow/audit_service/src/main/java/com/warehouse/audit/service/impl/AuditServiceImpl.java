package com.warehouse.audit.service.impl;

import org.springframework.stereotype.Service;
import java.util.List;

import com.warehouse.audit.entity.Audit;
import com.warehouse.audit.repository.AuditRepository;
import com.warehouse.audit.service.AuditService;
import com.warehouse.audit.exception.ResourceNotFoundException;

@Service
public class AuditServiceImpl implements AuditService {

    private final AuditRepository repository;

    public AuditServiceImpl(AuditRepository repository) {
        this.repository = repository;
    }

    @Override
    public Audit createAudit(Audit audit) {
        return repository.save(audit);
    }

    @Override
    public List<Audit> getAllAudits() {
        return repository.findAll();
    }

    @Override
    public Audit getAuditById(String id) {
        return repository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Audit not found with id: " + id));
    }

    @Override
    public List<Audit> getByOrderId(String orderId) {
        return repository.findByOrderId(orderId);
    }

    @Override
    public Audit updateAudit(String id, Audit audit) {

        Audit existing = getAuditById(id);

        existing.setOrderId(audit.getOrderId());
        existing.setAction(audit.getAction());
        existing.setPerformedBy(audit.getPerformedBy());
        existing.setRole(audit.getRole());

        return repository.save(existing);
    }

    @Override
    public void deleteAudit(String id) {

        Audit audit = getAuditById(id);
        repository.delete(audit);
    }
}
