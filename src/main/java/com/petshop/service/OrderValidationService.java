package com.petshop.service;

import java.util.Map;

public interface OrderValidationService {
    ValidationResult validateOrder(Object orderRequest);
    ValidationResult validateDeliveryMethod(Integer productId, String deliveryMethod);

    class ValidationResult {
        private boolean valid;
        private String errorMessage;

        public ValidationResult(boolean valid, String errorMessage) {
            this.valid = valid;
            this.errorMessage = errorMessage;
        }

        public boolean isValid() { return valid; }
        public String getErrorMessage() { return errorMessage; }

        public static ValidationResult success() {
            return new ValidationResult(true, null);
        }

        public static ValidationResult failure(String message) {
            return new ValidationResult(false, message);
        }
    }
}
