package com.warehouse.audit.service;

import com.warehouse.audit.entity.Audit;

import jakarta.validation.Valid;

import java.util.List;

public interface AuditService {

    Audit createAudit(Audit audit);

    List<Audit> getAllAudits();

    Audit getAuditById(String id);

    List<Audit> getByOrderId(String orderId);

    void deleteAudit(String id);

	Audit updateAudit(String id, @Valid Audit audit);
}
