package com.warehouse.inventory.service;

import java.util.List;
import com.warehouse.inventory.entity.Product;

public interface ProductService {

  
    Product createProduct(Product product);

   
    List<Product> getAllProducts();

  
    Product getProductById(String id);

 
    Product updateProduct(String id, Product product);

 
    void deleteProduct(String id);


    String reduceStock(String sku, int quantity);
}
