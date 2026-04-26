package com.petshop.service.impl;

import com.petshop.entity.Product;
import com.petshop.entity.User;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.ProductMapper;
import com.petshop.mapper.UserMapper;
import com.petshop.service.OrderValidationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Set;
import java.util.HashSet;
import java.util.Arrays;

@Service
public class OrderValidationServiceImpl implements OrderValidationService {

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private UserMapper userMapper;

    private static final Set<String> VALID_DELIVERY_METHODS = new HashSet<>(
            Arrays.asList("logistics", "pickup", "pet_specific_logistics", "self_pickup", "home_delivery"));

    private static final Set<String> VALID_TRADE_MODES = new HashSet<>(
            Arrays.asList("direct", "auction", "crowdfunding", "group_buy", "second_hand"));

    @Override
    public ValidationResult validateOrder(Object orderRequest) {
        return ValidationResult.success();
    }

    @Override
    public ValidationResult validateDeliveryMethod(Integer productId, String deliveryMethod) {
        if (productId == null) {
            return ValidationResult.failure("Product ID cannot be null");
        }

        Product product = productMapper.selectById(productId);
        if (product == null) {
            return ValidationResult.failure("Product not found: " + productId);
        }

        if (deliveryMethod == null || deliveryMethod.trim().isEmpty()) {
            return ValidationResult.failure("Delivery method cannot be empty");
        }

        if (!VALID_DELIVERY_METHODS.contains(deliveryMethod)) {
            return ValidationResult.failure("Invalid delivery method: " + deliveryMethod);
        }

        String productDeliveryMethods = product.getDeliveryMethods();
        if (productDeliveryMethods != null && !productDeliveryMethods.trim().isEmpty()) {
            String[] availableMethods = productDeliveryMethods.split(",");
            boolean methodAvailable = Arrays.stream(availableMethods)
                    .map(String::trim)
                    .anyMatch(m -> m.equals(deliveryMethod));

            if (!methodAvailable) {
                return ValidationResult.failure(
                        "Delivery method '" + deliveryMethod + "' is not available for this product");
            }
        } else if (product.getDeliveryMethod() != null && !product.getDeliveryMethod().equals(deliveryMethod)) {
            if (!"pickup".equals(deliveryMethod)) {
                return ValidationResult.failure(
                        "Delivery method '" + deliveryMethod + "' does not match product's default: " + product.getDeliveryMethod());
            }
        }

        return ValidationResult.success();
    }

    public boolean isPrescriptionRequired(Integer productId) {
        Product product = productMapper.selectById(productId);
        return product != null && Boolean.TRUE.equals(product.getPrescriptionRequired());
    }

    public boolean isRegionRestricted(Integer productId, String region) {
        Product product = productMapper.selectById(productId);
        if (product == null || product.getRestrictedRegions() == null || product.getRestrictedRegions().trim().isEmpty()) {
            return false;
        }
        String[] restrictedRegions = product.getRestrictedRegions().split(",");
        return Arrays.stream(restrictedRegions)
                .map(String::trim)
                .anyMatch(r -> r.equals(region));
    }

    public boolean isPurchaseLimitExceeded(Integer productId, Integer quantity, Integer currentQuantity) {
        Product product = productMapper.selectById(productId);
        if (product == null || product.getPurchaseLimit() == null || product.getPurchaseLimit() <= 0) {
            return false;
        }
        int totalQuantity = (currentQuantity != null ? currentQuantity : 0) + quantity;
        return totalQuantity > product.getPurchaseLimit();
    }
}
