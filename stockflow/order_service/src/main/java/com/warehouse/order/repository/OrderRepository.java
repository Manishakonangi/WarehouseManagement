package com.warehouse.order.repository;

import com.warehouse.order.entity.Order;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface OrderRepository extends MongoRepository<Order, String> {

    List<Order> findByWorkeremail(String workeremail);

    
    List<Order> findByWorkeremailIsNull();
}
