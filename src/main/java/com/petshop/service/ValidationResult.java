package com.petshop.service;

import lombok.Data;
import java.util.ArrayList;
import java.util.List;

@Data
public class ValidationResult {
    private boolean valid;
    private String message;
    private List<String> errors;

    public ValidationResult() {
        this.errors = new ArrayList<>();
    }

    public static ValidationResult success() {
        ValidationResult result = new ValidationResult();
        result.setValid(true);
        result.setMessage("验证通过");
        return result;
    }

    public static ValidationResult fail(String message) {
        ValidationResult result = new ValidationResult();
        result.setValid(false);
        result.setMessage(message);
        return result;
    }

    public ValidationResult addError(String error) {
        this.errors.add(error);
        return this;
    }
}
