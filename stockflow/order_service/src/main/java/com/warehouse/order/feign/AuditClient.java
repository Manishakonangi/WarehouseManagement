package com.warehouse.order.feign;

import com.warehouse.order.dto.AuditRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(
        name = "audit-service"
     
)
public interface AuditClient {

    @PostMapping("/api/audit")
    void createAudit(@RequestBody AuditRequest request);
}
