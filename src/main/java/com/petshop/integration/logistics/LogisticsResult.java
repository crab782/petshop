package com.petshop.integration.logistics;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class LogisticsResult {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateOrderResult {
        private Boolean success;
        private String message;
        private String trackingNumber;
        private String orderId;
        private BigDecimal freight;
        private LocalDateTime estimatedDeliveryTime;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QueryResult {
        private Boolean success;
        private String message;
        private String trackingNumber;
        private String status;
        private String statusDesc;
        private List<TrackInfo> trackInfoList;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SubscribeResult {
        private Boolean success;
        private String message;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LabelResult {
        private Boolean success;
        private String message;
        private String trackingNumber;
        private String labelUrl;
        private byte[] labelData;
        private String format;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CancelResult {
        private Boolean success;
        private String message;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TrackInfo {
        private LocalDateTime time;
        private String status;
        private String context;
        private String location;
        private String operator;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class HealthCheckResult {
        private Boolean healthy;
        private String providerCode;
        private String providerName;
        private String message;
        private LocalDateTime checkTime;
    }
}
