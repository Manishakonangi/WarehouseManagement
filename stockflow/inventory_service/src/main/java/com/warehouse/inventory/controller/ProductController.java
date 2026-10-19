package com.warehouse.inventory.controller;

import java.util.List;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.warehouse.inventory.entity.Product;
import com.warehouse.inventory.service.ProductService;

@RestController
@RequestMapping("/api/products")
@CrossOrigin
public class ProductController {

    private final ProductService service;

    public ProductController(ProductService service) {
        this.service = service;
    }


    @PreAuthorize("hasAnyRole('ADMIN','SUPERVISOR')")
    @PostMapping
    public Product create(@RequestBody Product product) {

    
        if (product.getStatus() == null || product.getStatus().isEmpty()) {
            product.setStatus("Waiting Admin Approval");
        }

        return service.createProduct(product);
    }


    @PreAuthorize("hasAnyRole('ADMIN','SUPERVISOR','WORKER')")
    @GetMapping
    public List<Product> getAll() {
        return service.getAllProducts();
    }


    @PreAuthorize("hasAnyRole('ADMIN','SUPERVISOR','WORKER')")
    @GetMapping("/{id}")
    public Product getById(@PathVariable String id) {
        return service.getProductById(id);
    }


    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public Product update(@PathVariable String id,
                          @RequestBody Product product) {

        return service.updateProduct(id, product);
    }

 
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public String delete(@PathVariable String id) {
        service.deleteProduct(id);
        return "Product Deleted Successfully";
    }


    @PreAuthorize("hasAnyRole('ADMIN','SUPERVISOR')")
    @PutMapping("/reduce/{sku}/{qty}")
    public String reduceStock(@PathVariable String sku,
                              @PathVariable int qty) {

        return service.reduceStock(sku, qty);
    }
}
