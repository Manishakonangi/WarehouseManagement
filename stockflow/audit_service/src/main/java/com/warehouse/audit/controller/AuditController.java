package com.warehouse.audit.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import jakarta.validation.Valid;
import java.util.List;

import com.warehouse.audit.entity.Audit;
import com.warehouse.audit.service.AuditService;

@RestController
@RequestMapping("/api/audit")
@CrossOrigin
public class AuditController {

    private final AuditService service;

    public AuditController(AuditService service) {
        this.service = service;
    }

 
    @PreAuthorize("hasAnyRole('SUPERVISOR','ADMIN')")
    @PostMapping
    public Audit create(@Valid @RequestBody Audit audit) {
        return service.createAudit(audit);
    }

  
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public List<Audit> getAll() {
        return service.getAllAudits();
    }

 
    @PreAuthorize("hasAnyRole('ADMIN','SUPERVISOR')")
    @GetMapping("/{id}")
    public Audit getById(@PathVariable String id) {
        return service.getAuditById(id);
    }


    @PreAuthorize("hasAnyRole('ADMIN','SUPERVISOR')")
    @GetMapping("/order/{orderId}")
    public List<Audit> getByOrder(@PathVariable String orderId) {
        return service.getByOrderId(orderId);
    }


    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public Audit update(@PathVariable String id,
                        @Valid @RequestBody Audit audit) {
        return service.updateAudit(id, audit);
    }

 
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public String delete(@PathVariable String id) {
        service.deleteAudit(id);
        return "Audit deleted successfully";
    }
}


