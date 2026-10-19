package com.warehouse.inventory.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import com.warehouse.inventory.entity.Product;

@Repository
public interface ProductRepository extends MongoRepository<Product, String> {

  
    Optional<Product> findBySku(String sku);
}
