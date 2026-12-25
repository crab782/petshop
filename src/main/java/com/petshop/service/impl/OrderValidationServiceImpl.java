package com.petshop.service.impl;

import com.petshop.service.OrderValidationService;

import com.petshop.service.ValidationResult;

import org.springframework.stereotype.Service;
@Service
public class OrderValidationServiceImpl implements OrderValidationService {

    @Override
    public ValidationResult validateOrder(Object orderRequest) {
        return ValidationResult.success();
    }

    @Override
    public ValidationResult validateDeliveryMethod(Integer productId, String deliveryMethod) {
        return ValidationResult.success();
    }
}
