package com.petshop.service.impl;

import com.petshop.entity.Product;
import com.petshop.service.impl.ProductExpiryServiceImpl;


import com.petshop.service.ProductExpiryService;


import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
public class ProductExpiryServiceImpl implements ProductExpiryService {

    @Override
    public boolean checkAndUpdateNearExpiry(Product product, LocalDate expiryDate) {
        return false;
    }

    @Override
    public List<Product> getNearExpiryProducts(Integer merchantId) {
        return List.of();
    }

    @Override
    public List<Product> getAllNearExpiryProducts() {
        return List.of();
    }

    @Override
    public boolean isExpired(Integer productId) {
        return false;
    }

    @Override
    public List<Product> getExpiringSoonProducts(int days) {
        return List.of();
    }

    @Override
    public void batchUpdateNearExpiryStatus() {
        // TODO: implement
    }
}
