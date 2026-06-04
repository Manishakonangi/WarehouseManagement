package com.warehouse.order.service.impl;

import com.warehouse.order.entity.*;
import com.warehouse.order.repository.OrderRepository;
import com.warehouse.order.service.OrderService;
import com.warehouse.order.feign.InventoryClient;
import com.warehouse.order.feign.AuditClient;
import com.warehouse.order.feign.NotificationClient;
import com.warehouse.order.dto.AuditRequest;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final InventoryClient inventoryClient;
    private final AuditClient auditClient;
    private final NotificationClient notificationClient;

    public OrderServiceImpl(OrderRepository orderRepository,
                            InventoryClient inventoryClient,
                            AuditClient auditClient,
                            NotificationClient notificationClient) {
        this.orderRepository = orderRepository;
        this.inventoryClient = inventoryClient;
        this.auditClient = auditClient;
        this.notificationClient = notificationClient;
    }

   
    @Override
    public Order createOrder(Order order) {

        try {
            inventoryClient.reduceStock(order.getSku(), order.getQty());
        } catch (Exception e) {
            throw new RuntimeException("Inventory service failed or insufficient stock");
        }

        order.setStatus(OrderStatus.PENDING_PICK);
        order.setWorkeremail(null);
        order.setPickStart(null);
        order.setPackedTime(null);
        order.setReadyTime(null);
        order.setDispatchTime(null);

        Order saved = orderRepository.save(order);

        try {
            sendAudit(saved.getOrderId(), "ORDER_CREATED");
        } catch (Exception e) {
            System.out.println("Audit service down");
        }

        return saved;
    }

   

    
    @Override
    public void deleteOrder(String id) {
        if (!orderRepository.existsById(id)) {
            throw new RuntimeException("Order not found");
        }
        orderRepository.deleteById(id);
    }

    @Override
    public List<Order> getOrders() {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || auth.getAuthorities().isEmpty()) {
            throw new RuntimeException("Unauthorized");
        }

        String role = auth.getAuthorities().iterator().next().getAuthority();
        String username = auth.getName();

        if ("ROLE_ADMIN".equals(role) || "ROLE_SUPERVISOR".equals(role)) {
            return orderRepository.findAll();
        }

        if ("ROLE_WORKER".equals(role)) {

            // 🔥 VERY IMPORTANT FIX
            List<Order> assigned = orderRepository.findByWorkeremail(username);
            List<Order> unassigned = orderRepository.findByWorkeremailIsNull();

            assigned.addAll(unassigned);

            return assigned;
        }

        throw new RuntimeException("Access denied");
    }

  
    @Override
    public Order startPick(String id) {

        Order order = getOrder(id);

        if (!OrderStatus.PENDING_PICK.equals(order.getStatus())) {
            throw new RuntimeException("Order must be PENDING_PICK");
        }

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String workerEmail = auth.getName();

        order.setWorkeremail(workerEmail);
        order.setStatus(OrderStatus.PICK_STARTED);
        order.setPickStart(LocalDateTime.now());

        Order updated = orderRepository.save(order);

        sendAudit(updated.getOrderId(), "PICK_STARTED");

        return updated;
    }

   
    @Override
    public Order packOrder(String id) {

        Order order = getOrder(id);

        if (!OrderStatus.PICK_STARTED.equals(order.getStatus())) {
            throw new RuntimeException("Order must be PICK_STARTED");
        }

        order.setStatus(OrderStatus.PACKED);
        order.setPackedTime(LocalDateTime.now());

        return orderRepository.save(order);
    }

   
    @Override
    public Order readyOrder(String id) {

        Order order = getOrder(id);

        if (!OrderStatus.PACKED.equals(order.getStatus())) {
            throw new RuntimeException("Order must be PACKED");
        }

        order.setStatus(OrderStatus.READY);
        order.setReadyTime(LocalDateTime.now());

        return orderRepository.save(order);
    }

    
    @Override
    public Order verifyOrder(String id) {

        Order order = getOrder(id);

        if (!OrderStatus.READY.equals(order.getStatus())) {
            throw new RuntimeException("Order must be READY");
        }

        order.setStatus(OrderStatus.VERIFIED);   // ⭐ IMPORTANT
        Order updated = orderRepository.save(order);

        sendAudit(updated.getOrderId(), "ORDER_VERIFIED");

        return updated;
    }
    @Override
    public Order dispatchOrder(String id) {

        Order order = getOrder(id);

        if (!OrderStatus.VERIFIED.equals(order.getStatus())) {
            throw new RuntimeException("Order must be VERIFIED");
        }

        order.setStatus(OrderStatus.DISPATCHED);
        order.setDispatchTime(LocalDateTime.now());

        Order updated = orderRepository.save(order);

        sendAudit(updated.getOrderId(), "ORDER_DISPATCHED");

        return updated;
    }
    
    @Override
    public Order getOrderById(String id) {
        return getOrder(id);
    }

    private Order getOrder(String id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
    }

    
    private void sendAudit(String orderId, String action) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();

            String username = auth != null ? auth.getName() : "SYSTEM";
            String role = auth != null && !auth.getAuthorities().isEmpty()
                    ? auth.getAuthorities().iterator().next().getAuthority()
                    : "SYSTEM";

            AuditRequest request = new AuditRequest();
            request.setOrderId(orderId);
            request.setAction(action);
            request.setPerformedBy(username);
            request.setRole(role);

            auditClient.createAudit(request);

        } catch (Exception e) {
            System.out.println("Audit service unavailable");
        }
    }
}
