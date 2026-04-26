package com.petshop.dto;

import java.math.BigDecimal;

public class OrderPreviewItemDTO {
    private Integer productId;
    private String productName;
    private String productImage;
    private BigDecimal price;
    private Integer quantity;
    private BigDecimal subtotal;
    private String petType;
    private Boolean isLivePet;
    private Boolean prescriptionRequired;

    public OrderPreviewItemDTO() {
    }

    public OrderPreviewItemDTO(Integer productId, String productName, String productImage, BigDecimal price, Integer quantity, BigDecimal subtotal, String petType, Boolean isLivePet, Boolean prescriptionRequired) {
        this.productId = productId;
        this.productName = productName;
        this.productImage = productImage;
        this.price = price;
        this.quantity = quantity;
        this.subtotal = subtotal;
        this.petType = petType;
        this.isLivePet = isLivePet;
        this.prescriptionRequired = prescriptionRequired;
    }

    public Integer getProductId() {
        return productId;
    }

    public void setProductId(Integer productId) {
        this.productId = productId;
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName;
    }

    public String getProductImage() {
        return productImage;
    }

    public void setProductImage(String productImage) {
        this.productImage = productImage;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public BigDecimal getSubtotal() {
        return subtotal;
    }

    public void setSubtotal(BigDecimal subtotal) {
        this.subtotal = subtotal;
    }

    public String getPetType() {
        return petType;
    }

    public void setPetType(String petType) {
        this.petType = petType;
    }

    public Boolean getIsLivePet() {
        return isLivePet;
    }

    public void setIsLivePet(Boolean isLivePet) {
        this.isLivePet = isLivePet;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Integer productId;
        private String productName;
        private String productImage;
        private BigDecimal price;
        private Integer quantity;
        private BigDecimal subtotal;
        private String petType;
        private Boolean isLivePet;
        private Boolean prescriptionRequired;

        public Builder productId(Integer productId) {
            this.productId = productId;
            return this;
        }

        public Builder productName(String productName) {
            this.productName = productName;
            return this;
        }

        public Builder productImage(String productImage) {
            this.productImage = productImage;
            return this;
        }

        public Builder price(BigDecimal price) {
            this.price = price;
            return this;
        }

        public Builder quantity(Integer quantity) {
            this.quantity = quantity;
            return this;
        }

        public Builder subtotal(BigDecimal subtotal) {
            this.subtotal = subtotal;
            return this;
        }

        public Builder petType(String petType) {
            this.petType = petType;
            return this;
        }

        public Builder isLivePet(Boolean isLivePet) {
            this.isLivePet = isLivePet;
            return this;
        }

        public Builder prescriptionRequired(Boolean prescriptionRequired) {
            this.prescriptionRequired = prescriptionRequired;
            return this;
        }

        public OrderPreviewItemDTO build() {
            return new OrderPreviewItemDTO(productId, productName, productImage, price, quantity, subtotal, petType, isLivePet, prescriptionRequired);
        }
    }
}
