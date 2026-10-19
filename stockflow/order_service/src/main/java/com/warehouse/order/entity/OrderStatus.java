package com.warehouse.order.entity;


public enum OrderStatus {
    PENDING_PICK,
    PICK_STARTED,
    PACKED,
    READY,
    VERIFIED,
    DISPATCHED
}