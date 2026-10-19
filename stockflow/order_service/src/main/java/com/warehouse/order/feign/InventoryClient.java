package com.warehouse.order.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.warehouse.order.config.FeignConfig;

@FeignClient(
        name = "inventory-service",
        		url = "http://localhost:8088",
        configuration = FeignConfig.class
)
public interface InventoryClient {

    @PutMapping("/api/products/reduce/{sku}/{qty}")
    String reduceStock(
            @PathVariable("sku") String sku,
            @PathVariable("qty") int qty
    );
}