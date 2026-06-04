package com.warehouse.order.entity;

import java.time.LocalDateTime;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;

@Document(collection = "orders")
public class Order {

    @Id
    @Schema(accessMode = Schema.AccessMode.READ_ONLY)
    private String id;

    @NotBlank(message = "Order ID is required")
    private String orderId;

    @NotBlank(message = "SKU is required")
    private String sku;

    @Positive(message = "Quantity must be greater than 0")
    private int qty;

    @NotBlank(message = "Bin is required")
    private String bin;

    @Schema(accessMode = Schema.AccessMode.READ_ONLY)

    private OrderStatus status;

    private String workeremail;

    @Schema(accessMode = Schema.AccessMode.READ_ONLY)
    private LocalDateTime pickStart;

    @Schema(accessMode = Schema.AccessMode.READ_ONLY)
    private LocalDateTime packedTime;

    @Schema(accessMode = Schema.AccessMode.READ_ONLY)
    private LocalDateTime readyTime;

    @Schema(accessMode = Schema.AccessMode.READ_ONLY)
    private LocalDateTime dispatchTime;

public String getId() {
return id;
}

public String getWorkeremail() {
return workeremail;
}

public void setWorkeremail(String workeremail) {
this.workeremail = workeremail;
}

public void setId(String id) {
this.id = id;
}

public String getOrderId() {
return orderId;
}

public void setOrderId(String orderId) {
this.orderId = orderId;
}

public String getSku() {
return sku;
}

public void setSku(String sku) {
this.sku = sku;
}

public int getQty() {
return qty;
}

public void setQty(int qty) {
this.qty = qty;
}

public String getBin() {
return bin;
}

public void setBin(String bin) {
this.bin = bin;
}

public OrderStatus getStatus() {
return status;
}

public void setStatus(OrderStatus status) {
this.status = status;
}



public LocalDateTime getPickStart() {
return pickStart;
}

public void setPickStart(LocalDateTime pickStart) {
this.pickStart = pickStart;
}

public LocalDateTime getPackedTime() {
return packedTime;
}

public void setPackedTime(LocalDateTime packedTime) {
this.packedTime = packedTime;
}

public LocalDateTime getReadyTime() {
return readyTime;
}

public void setReadyTime(LocalDateTime readyTime) {
this.readyTime = readyTime;
}

public LocalDateTime getDispatchTime() {
return dispatchTime;
}

public void setDispatchTime(LocalDateTime dispatchTime) {
this.dispatchTime = dispatchTime;
}

 
}


