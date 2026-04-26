package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.Product;
import com.petshop.mapper.ProductMapper;
import com.petshop.service.ProductExpiryService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDate;
import java.util.List;

@Service
public class ProductExpiryServiceImpl implements ProductExpiryService {

    @Resource
    private ProductMapper productMapper;

    private static final int NEAR_EXPIRY_DAYS = 180;

    @Override
    @Transactional
    public boolean checkAndUpdateNearExpiry(Product product, LocalDate expiryDate) {
        if (expiryDate == null) {
            product.setIsNearExpiry(false);
            return false;
        }

        LocalDate today = LocalDate.now();
        LocalDate thresholdDate = today.plusDays(NEAR_EXPIRY_DAYS);
        
        boolean isNearExpiry = expiryDate.isBefore(thresholdDate) && !expiryDate.isBefore(today);
        boolean isExpired = expiryDate.isBefore(today) || expiryDate.isEqual(today);
        
        if (isNearExpiry && !isExpired) {
            product.setIsNearExpiry(true);
            productMapper.updateById(product);
            return true;
        } else {
            product.setIsNearExpiry(false);
            productMapper.updateById(product);
            return false;
        }
    }

    @Override
    public List<Product> getNearExpiryProducts(Integer merchantId) {
        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<>();
        
        if (merchantId != null) {
            wrapper.eq(Product::getMerchantId, merchantId);
        }
        
        wrapper.eq(Product::getIsNearExpiry, true)
               .eq(Product::getStatus, "enabled")
               .isNotNull(Product::getExpiryDate);
        
        return productMapper.selectList(wrapper);
    }

    @Override
    public List<Product> getAllNearExpiryProducts() {
        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Product::getIsNearExpiry, true)
               .eq(Product::getStatus, "enabled")
               .isNotNull(Product::getExpiryDate);
        
        return productMapper.selectList(wrapper);
    }

    @Override
    public boolean isExpired(Integer productId) {
        Product product = productMapper.selectById(productId);
        if (product == null || product.getExpiryDate() == null) {
            return false;
        }
        
        LocalDate today = LocalDate.now();
        return product.getExpiryDate().isBefore(today) || product.getExpiryDate().isEqual(today);
    }

    @Override
    public List<Product> getExpiringSoonProducts(int days) {
        LocalDate today = LocalDate.now();
        LocalDate thresholdDate = today.plusDays(days);
        
        List<Product> allProducts = productMapper.selectList(
            new LambdaQueryWrapper<Product>()
                .isNotNull(Product::getExpiryDate)
                .eq(Product::getStatus, "enabled")
        );
        
        return allProducts.stream()
            .filter(p -> p.getExpiryDate() != null)
            .filter(p -> !p.getExpiryDate().isBefore(today))
            .filter(p -> p.getExpiryDate().isBefore(thresholdDate) || p.getExpiryDate().isEqual(thresholdDate))
            .toList();
    }

    @Override
    @Transactional
    public void batchUpdateNearExpiryStatus() {
        List<Product> allProducts = productMapper.selectList(
            new LambdaQueryWrapper<Product>()
                .isNotNull(Product::getExpiryDate)
                .eq(Product::getStatus, "enabled")
        );
        
        LocalDate today = LocalDate.now();
        LocalDate thresholdDate = today.plusDays(NEAR_EXPIRY_DAYS);
        
        for (Product product : allProducts) {
            if (product.getExpiryDate() != null) {
                boolean isNearExpiry = product.getExpiryDate().isBefore(thresholdDate) 
                                     && !product.getExpiryDate().isBefore(today);
                
                if (!product.getIsNearExpiry().equals(isNearExpiry)) {
                    product.setIsNearExpiry(isNearExpiry);
                    productMapper.updateById(product);
                }
            }
        }
    }
}
