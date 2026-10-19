package com.warehouse.order.controller;

import com.warehouse.order.entity.Order;
import com.warehouse.order.service.OrderService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService service;

    public OrderController(OrderService service) {
        this.service = service;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public Order create(@RequestBody Order order) {
        return service.createOrder(order);
    }

    @PreAuthorize("hasAnyRole('ADMIN','SUPERVISOR','WORKER')")
    @GetMapping
    public List<Order> getOrders() {
        return service.getOrders();
    }

    @PreAuthorize("hasRole('WORKER')")
    @PutMapping("/{id}/pick")
    public Order pick(@PathVariable String id) {
        return service.startPick(id);
    }

    @PreAuthorize("hasRole('WORKER')")
    @PutMapping("/{id}/pack")
    public Order pack(@PathVariable String id) {
        return service.packOrder(id);
    }

    @PreAuthorize("hasRole('WORKER')")
    @PutMapping("/{id}/ready")
    public Order ready(@PathVariable String id) {
        return service.readyOrder(id);
    }

    @PreAuthorize("hasRole('SUPERVISOR')")
    @PutMapping("/{id}/verify")
    public Order verify(@PathVariable String id) {
        return service.verifyOrder(id);   
    }

    @PreAuthorize("hasRole('SUPERVISOR')")
    @PutMapping("/{id}/dispatch")
    public Order dispatch(@PathVariable String id) {
        return service.dispatchOrder(id); 
    }
   
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public String delete(@PathVariable String id) {
        service.deleteOrder(id);
        return "Order deleted successfully";
    }
    @PreAuthorize("hasAnyRole('ADMIN','SUPERVISOR','WORKER')")
    @GetMapping("/{id}")
    public Order getById(@PathVariable String id) {
        return service.getOrderById(id);
    }


}

