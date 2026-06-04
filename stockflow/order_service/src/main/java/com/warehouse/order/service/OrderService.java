package com.warehouse.order.service;

import com.warehouse.order.entity.Order;
import java.util.List;

public interface OrderService {

    Order createOrder(Order order);

    List<Order> getOrders();

    Order startPick(String id);

    Order packOrder(String id);

    Order readyOrder(String id);

    Order verifyOrder(String id);
    Order dispatchOrder(String id);

    void deleteOrder(String id);

    Order getOrderById(String id);  
}




