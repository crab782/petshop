package com.petshop.dto;

import java.math.BigDecimal;

/**
 * 服务数据传输对象
 * 用于服务的展示和查询操作
 */
public class ServiceDTO {
    private Integer id;
    private String name;
    private String description;
    private BigDecimal price;
    private Integer duration;
    private Integer merchantId;
    private String merchantName;
    private String category;
    private String image;
    private String status;
    
    /**
     * 服务类型：boarding-寄养/training-训练/transportation-出行/funeral-殡葬/other-其他
     */
    private String serviceType;
    
    /**
     * 最大服务容量（如床位数量）
     */
    private Integer maxCapacity;
    
    /**
     * 可用容量
     */
    private Integer availableCapacity;
    
    /**
     * 服务距离（km，用于出行服务）
     */
    private Double distance;
    
    /**
     * 服务要求说明
     */
    private String requirements;
    
    /**
     * 设备要求
     */
    private String equipment;

    public ServiceDTO() {
    }

    public ServiceDTO(Integer id, String name, String description, BigDecimal price, Integer duration, 
                     Integer merchantId, String merchantName, String category, String image, String status,
                     String serviceType, Integer maxCapacity, Integer availableCapacity, Double distance,
                     String requirements, String equipment) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.price = price;
        this.duration = duration;
        this.merchantId = merchantId;
        this.merchantName = merchantName;
        this.category = category;
        this.image = image;
        this.status = status;
        this.serviceType = serviceType;
        this.maxCapacity = maxCapacity;
        this.availableCapacity = availableCapacity;
        this.distance = distance;
        this.requirements = requirements;
        this.equipment = equipment;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public Integer getDuration() {
        return duration;
    }

    public void setDuration(Integer duration) {
        this.duration = duration;
    }

    public Integer getMerchantId() {
        return merchantId;
    }

    public void setMerchantId(Integer merchantId) {
        this.merchantId = merchantId;
    }

    public String getMerchantName() {
        return merchantName;
    }

    public void setMerchantName(String merchantName) {
        this.merchantName = merchantName;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getServiceType() {
        return serviceType;
    }

    public void setServiceType(String serviceType) {
        this.serviceType = serviceType;
    }

    public Integer getMaxCapacity() {
        return maxCapacity;
    }

    public void setMaxCapacity(Integer maxCapacity) {
        this.maxCapacity = maxCapacity;
    }

    public Integer getAvailableCapacity() {
        return availableCapacity;
    }

    public void setAvailableCapacity(Integer availableCapacity) {
        this.availableCapacity = availableCapacity;
    }

    public Double getDistance() {
        return distance;
    }

    public void setDistance(Double distance) {
        this.distance = distance;
    }

    public String getRequirements() {
        return requirements;
    }

    public void setRequirements(String requirements) {
        this.requirements = requirements;
    }

    public String getEquipment() {
        return equipment;
    }

    public void setEquipment(String equipment) {
        this.equipment = equipment;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Integer id;
        private String name;
        private String description;
        private BigDecimal price;
        private Integer duration;
        private Integer merchantId;
        private String merchantName;
        private String category;
        private String image;
        private String status;
        private String serviceType;
        private Integer maxCapacity;
        private Integer availableCapacity;
        private Double distance;
        private String requirements;
        private String equipment;

        public Builder id(Integer id) {
            this.id = id;
            return this;
        }

        public Builder name(String name) {
            this.name = name;
            return this;
        }

        public Builder description(String description) {
            this.description = description;
            return this;
        }

        public Builder price(BigDecimal price) {
            this.price = price;
            return this;
        }

        public Builder duration(Integer duration) {
            this.duration = duration;
            return this;
        }

        public Builder merchantId(Integer merchantId) {
            this.merchantId = merchantId;
            return this;
        }

        public Builder merchantName(String merchantName) {
            this.merchantName = merchantName;
            return this;
        }

        public Builder category(String category) {
            this.category = category;
            return this;
        }

        public Builder image(String image) {
            this.image = image;
            return this;
        }

        public Builder status(String status) {
            this.status = status;
            return this;
        }

        public Builder serviceType(String serviceType) {
            this.serviceType = serviceType;
            return this;
        }

        public Builder maxCapacity(Integer maxCapacity) {
            this.maxCapacity = maxCapacity;
            return this;
        }

        public Builder availableCapacity(Integer availableCapacity) {
            this.availableCapacity = availableCapacity;
            return this;
        }

        public Builder distance(Double distance) {
            this.distance = distance;
            return this;
        }

        public Builder requirements(String requirements) {
            this.requirements = requirements;
            return this;
        }

        public Builder equipment(String equipment) {
            this.equipment = equipment;
            return this;
        }

        public ServiceDTO build() {
            return new ServiceDTO(id, name, description, price, duration, merchantId, merchantName, 
                                 category, image, status, serviceType, maxCapacity, availableCapacity, 
                                 distance, requirements, equipment);
        }
    }
}
