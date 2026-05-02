package com.petshop.dto;

import java.util.List;

public class CreateOrderRequest {
    private List<OrderItemRequest> items;
    private Integer addressId;
    private String paymentMethod;
    private String remark;
    private String deliveryMethod;
    private String tradeMode;
    private String prescriptionUrl;
    private String customInfo;
    private String specialAttributes;
    
    public CreateOrderRequest() {
    }
    
    public CreateOrderRequest(List<OrderItemRequest> items, Integer addressId, String paymentMethod, String remark, String deliveryMethod, String tradeMode, String prescriptionUrl, String customInfo, String specialAttributes) {
        this.items = items;
        this.addressId = addressId;
        this.paymentMethod = paymentMethod;
        this.remark = remark;
        this.deliveryMethod = deliveryMethod;
        this.tradeMode = tradeMode;
        this.prescriptionUrl = prescriptionUrl;
        this.customInfo = customInfo;
        this.specialAttributes = specialAttributes;
    }
    
    public List<OrderItemRequest> getItems() {
        return items;
    }
    
    public void setItems(List<OrderItemRequest> items) {
        this.items = items;
    }
    
    public Integer getAddressId() {
        return addressId;
    }
    
    public void setAddressId(Integer addressId) {
        this.addressId = addressId;
    }
    
    public String getPaymentMethod() {
        return paymentMethod;
    }
    
    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }
    
    public String getRemark() {
        return remark;
    }
    
    public void setRemark(String remark) {
        this.remark = remark;
    }

    public String getDeliveryMethod() {
        return deliveryMethod;
    }

    public void setDeliveryMethod(String deliveryMethod) {
        this.deliveryMethod = deliveryMethod;
    }

    public String getTradeMode() {
        return tradeMode;
    }

    public void setTradeMode(String tradeMode) {
        this.tradeMode = tradeMode;
    }

    public String getPrescriptionUrl() {
        return prescriptionUrl;
    }

    public void setPrescriptionUrl(String prescriptionUrl) {
        this.prescriptionUrl = prescriptionUrl;
    }

    public String getCustomInfo() {
        return customInfo;
    }

    public void setCustomInfo(String customInfo) {
        this.customInfo = customInfo;
    }

    public String getSpecialAttributes() {
        return specialAttributes;
    }

    public void setSpecialAttributes(String specialAttributes) {
        this.specialAttributes = specialAttributes;
    }
    
    public static class OrderItemRequest {
        private Integer productId;
        private Integer quantity;
        private Integer serviceId;
        private Integer petId;
        private Integer scheduleId;
        private Integer timeSlotId;
        private String appointmentTime;
        private String address;
        private Double distance;
        private String emergencyContact;
        private String type;
        
        public OrderItemRequest() {
        }
        
        public OrderItemRequest(Integer productId, Integer quantity) {
            this.productId = productId;
            this.quantity = quantity;
        }
        
        public Integer getProductId() {
            return productId;
        }
        
        public void setProductId(Integer productId) {
            this.productId = productId;
        }
        
        public Integer getQuantity() {
            return quantity;
        }
        
        public void setQuantity(Integer quantity) {
            this.quantity = quantity;
        }

        public Integer getServiceId() {
            return serviceId;
        }

        public void setServiceId(Integer serviceId) {
            this.serviceId = serviceId;
        }

        public Integer getPetId() {
            return petId;
        }

        public void setPetId(Integer petId) {
            this.petId = petId;
        }

        public Integer getScheduleId() {
            return scheduleId;
        }

        public void setScheduleId(Integer scheduleId) {
            this.scheduleId = scheduleId;
        }

        public Integer getTimeSlotId() {
            return timeSlotId;
        }

        public void setTimeSlotId(Integer timeSlotId) {
            this.timeSlotId = timeSlotId;
        }

        public String getAppointmentTime() {
            return appointmentTime;
        }

        public void setAppointmentTime(String appointmentTime) {
            this.appointmentTime = appointmentTime;
        }

        public String getAddress() {
            return address;
        }

        public void setAddress(String address) {
            this.address = address;
        }

        public Double getDistance() {
            return distance;
        }

        public void setDistance(Double distance) {
            this.distance = distance;
        }

        public String getEmergencyContact() {
            return emergencyContact;
        }

        public void setEmergencyContact(String emergencyContact) {
            this.emergencyContact = emergencyContact;
        }

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }
    }
}
