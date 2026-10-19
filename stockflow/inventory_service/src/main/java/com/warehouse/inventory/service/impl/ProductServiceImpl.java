package com.warehouse.inventory.service.impl;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.warehouse.inventory.entity.Product;
import com.warehouse.inventory.repository.ProductRepository;
import com.warehouse.inventory.service.ProductService;
import com.warehouse.inventory.exception.ResourceNotFoundException;

@Service
public class ProductServiceImpl implements ProductService {

    private final ProductRepository repository;

    public ProductServiceImpl(ProductRepository repository) {
        this.repository = repository;
    }

   
    @Override
    @Transactional
    public Product createProduct(Product product) {

       
        Product existing = repository.findBySku(product.getSku()).orElse(null);

        if (existing != null) {
           
            return repository.save(existing);
        }

      
        return repository.save(product);
    }

    @Override
    public List<Product> getAllProducts() {
        return repository.findAll();
    }

    @Override
    public Product getProductById(String id) {
        return repository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Product not found with id: " + id));
    }

  
    @Override
    @Transactional
    public Product updateProduct(String id, Product product) {

        Product existing = repository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Product not found with id: " + id));

      
        existing.setName(product.getName());
        existing.setSku(product.getSku());
        existing.setPrice(product.getPrice());
        existing.setQuantity(product.getQuantity());
        existing.setCategory(product.getCategory());

       
        existing.setSupervisorId(product.getSupervisorId());
        existing.setSupplier(product.getSupplier());
        existing.setBin(product.getBin());
        existing.setQc(product.getQc());
        existing.setStatus(product.getStatus());   
        existing.setTime(product.getTime());

        return repository.save(existing);
    }


    @Override
    public void deleteProduct(String id) {

        Product existing = repository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Product not found with id: " + id));

        repository.delete(existing);
    }

   
    @Override
    @Transactional
    public String reduceStock(String sku, int qty) {

        if (qty <= 0) {
            throw new RuntimeException("Quantity must be greater than zero");
        }

        Product product = repository.findBySku(sku)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Product not found with sku: " + sku));

        if (product.getQuantity() < qty) {
            throw new RuntimeException("Insufficient stock");
        }

        product.setQuantity(product.getQuantity() - qty);

        repository.save(product);

        return "Stock reduced successfully";
    }
}
