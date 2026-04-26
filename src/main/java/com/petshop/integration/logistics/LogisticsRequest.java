package com.petshop.integration.logistics;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class LogisticsRequest {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateOrder {
        private String orderId;
        private String senderName;
        private String senderPhone;
        private String senderProvince;
        private String senderCity;
        private String senderDistrict;
        private String senderAddress;
        private String receiverName;
        private String receiverPhone;
        private String receiverProvince;
        private String receiverCity;
        private String receiverDistrict;
        private String receiverAddress;
        private BigDecimal weight;
        private BigDecimal length;
        private BigDecimal width;
        private BigDecimal height;
        private String cargoName;
        private Integer quantity;
        private String remark;
        private String serviceType;
        private Integer payMethod;
        private Boolean needInsured;
        private BigDecimal insuredValue;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Subscribe {
        private String trackingNumber;
        private String callbackUrl;
        private String phone;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Label {
        private String trackingNumber;
        private String orderId;
        private String format;
        private String size;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Query {
        private String trackingNumber;
        private String phone;
    }
}
